import { useRef, useState, useEffect, useCallback } from 'react'
import { useFrame, ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { LocationId } from '@/types'
import { useGameStore } from '@/systems/store'
import { labelDistanceFactors, organelleLabelStyle } from '@/data/sceneLabels'
import { applyOrganelleMaterials, updateAnimatedMaterials } from '@/utils/materials'

const gltfLoader = new GLTFLoader()

interface OrganelleModelProps {
  modelFile: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  label?: string
  description?: string
  interactive?: boolean
  bobSpeed?: number
  bobAmount?: number
  rotateSpeed?: number
  /** When set, clicking the model navigates to this location */
  navigateTo?: LocationId
  navigationPrompt?: string
}

function setMeshesHighlight(root: THREE.Object3D, active: boolean) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    for (const mat of materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (active) {
          mat.emissive.set('#2266aa')
          mat.emissiveIntensity = 0.45
        } else {
          mat.emissive.set('#000000')
          mat.emissiveIntensity = 0
        }
        continue
      }
      if (mat instanceof THREE.ShaderMaterial && mat.uniforms.uRimColor) {
        mat.uniforms.uRimColor.value.set(active ? '#64c8ff' : '#a0d0ff')
        if (mat.uniforms.uRimPower) {
          mat.uniforms.uRimPower.value = active ? 1.5 : 3.0
        }
      }
    }
  })
}

export function OrganelleModel({
  modelFile,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  label,
  description,
  interactive = false,
  bobSpeed = 0,
  bobAmount = 0,
  rotateSpeed = 0,
  navigateTo,
  navigationPrompt,
}: OrganelleModelProps) {
  const groupRef = useRef<THREE.Group>(null)
  const modelRef = useRef<THREE.Object3D | null>(null)
  const [showLabel, setShowLabel] = useState(false)
  const [hoverPoint, setHoverPoint] = useState<THREE.Vector3 | null>(null)
  const [model, setModel] = useState<THREE.Object3D | null>(null)
  const [loadError, setLoadError] = useState(false)
  const initialY = position[1]

  const storeNavigateTo = useGameStore((s) => s.navigateTo)
  const isTransitioning = useGameStore((s) => s.isTransitioning)
  const recordAction = useGameStore((s) => s.recordAction)

  const isNavigable = Boolean(navigateTo)
  const isInteractive = interactive || isNavigable

  useEffect(() => {
    let cancelled = false
    const url = `/assets/models/organelles/${modelFile}`

    gltfLoader.load(
      url,
      (gltf) => {
        if (cancelled) return
        if (!gltf.scene) {
          console.warn(`Model has no scene: ${modelFile}`)
          setLoadError(true)
          return
        }
        const clone = gltf.scene.clone(true)
        clone.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material) {
            if (isNavigable) {
              child.userData.isNavigable = true
              child.userData.navigateTo = navigateTo
            }
            const mats = Array.isArray(child.material) ? child.material : [child.material]
            child.material = mats.length === 1
              ? mats[0].clone()
              : mats.map((m) => m.clone())
            const mat = (Array.isArray(child.material) ? child.material[0] : child.material) as THREE.MeshStandardMaterial
            if (mat.transparent && mat.opacity === 0) {
              mat.opacity = 0.8
            }
            mat.side = THREE.DoubleSide
          }
        })
        applyOrganelleMaterials(clone, modelFile)
        modelRef.current = clone
        setModel(clone)
      },
      undefined,
      (err) => {
        if (cancelled) return
        console.warn(`Failed to load model: ${modelFile}`, err)
        setLoadError(true)
      }
    )

    return () => {
      cancelled = true
      if (modelRef.current) {
        setMeshesHighlight(modelRef.current, false)
      }
    }
  }, [modelFile, isNavigable, navigateTo])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    if (modelRef.current) {
      updateAnimatedMaterials(modelRef.current, t)
    }
    if (bobSpeed > 0 && bobAmount > 0) {
      groupRef.current.position.y = initialY + Math.sin(t * bobSpeed) * bobAmount
    }
    if (rotateSpeed > 0) {
      groupRef.current.rotation.y += rotateSpeed * 0.01
    }
  })

  const handlePointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return
    e.stopPropagation()
    setShowLabel(true)
    if (groupRef.current) {
      const local = groupRef.current.worldToLocal(e.point.clone())
      setHoverPoint(local)
    }
    document.body.style.cursor = 'pointer'
    if (isNavigable && modelRef.current) {
      setMeshesHighlight(modelRef.current, true)
    }
  }, [isInteractive, isNavigable])

  const handlePointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isNavigable || !showLabel || !groupRef.current) return
    const local = groupRef.current.worldToLocal(e.point.clone())
    setHoverPoint(local)
  }, [isNavigable, showLabel])

  const handlePointerOut = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return
    e.stopPropagation()
    setShowLabel(false)
    setHoverPoint(null)
    document.body.style.cursor = 'default'
    if (modelRef.current) {
      setMeshesHighlight(modelRef.current, false)
    }
  }, [isInteractive])

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    if (!isNavigable || !navigateTo) return
    e.stopPropagation()
    if (isTransitioning) return
    recordAction()
    storeNavigateTo(navigateTo)
  }, [isNavigable, navigateTo, isTransitioning, recordAction, storeNavigateTo])

  const scaleArr: [number, number, number] = Array.isArray(scale) ? scale : [scale, scale, scale]

  const displayLabel = isNavigable && navigationPrompt
    ? navigationPrompt
    : label
  const displayDescription = isNavigable ? undefined : description

  if (loadError) {
    return (
      <group position={position}>
        <mesh>
          <sphereGeometry args={[0.5, 12, 12]} />
          <meshStandardMaterial color="#556688" emissive="#334466" emissiveIntensity={0.3} />
        </mesh>
        {label && (
          <Html center distanceFactor={15} style={{ pointerEvents: 'none' }}>
            <div style={{ color: '#8899aa', fontSize: '11px' }}>{label} (placeholder)</div>
          </Html>
        )}
      </group>
    )
  }

  if (!model) {
    return (
      <group position={position}>
        <mesh>
          <sphereGeometry args={[0.3, 8, 8]} />
          <meshStandardMaterial color="#334466" transparent opacity={0.2} />
        </mesh>
      </group>
    )
  }

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <group
        scale={scaleArr}
        onClick={isNavigable ? handleClick : undefined}
        onPointerOver={isInteractive ? handlePointerOver : undefined}
        onPointerMove={isNavigable ? handlePointerMove : undefined}
        onPointerOut={isInteractive ? handlePointerOut : undefined}
      >
        <primitive object={model} />
      </group>

      {showLabel && displayLabel && hoverPoint && (
        <Html
          position={hoverPoint}
          center
          distanceFactor={isNavigable ? labelDistanceFactors.organelleNav : labelDistanceFactors.organelle}
          style={{ pointerEvents: 'none' }}
        >
          <div style={{
            background: isNavigable
              ? 'rgba(0, 40, 80, 0.92)'
              : 'rgba(10, 8, 32, 0.9)',
            color: isNavigable ? '#64C8FF' : '#fff',
            padding: organelleLabelStyle.padding,
            borderRadius: organelleLabelStyle.borderRadius,
            fontSize: organelleLabelStyle.fontSize,
            fontFamily: "'Segoe UI', sans-serif",
            whiteSpace: 'nowrap',
            border: isNavigable
              ? '1px solid rgba(100, 200, 255, 0.5)'
              : '1px solid rgba(180, 120, 255, 0.4)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            pointerEvents: 'none',
          }}>
            <strong style={{ fontSize: organelleLabelStyle.titleFontSize }}>{displayLabel}</strong>
            {displayDescription && (
              <div style={{
                fontSize: organelleLabelStyle.descriptionFontSize,
                opacity: 0.75,
                marginTop: '3px',
                maxWidth: organelleLabelStyle.descriptionMaxWidth,
                whiteSpace: 'normal',
                lineHeight: 1.35,
              }}>
                {displayDescription}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  )
}

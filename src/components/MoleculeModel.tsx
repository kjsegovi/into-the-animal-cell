import { useRef, useState, useMemo, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Html } from '@react-three/drei'
import * as THREE from 'three'
import { MoleculeDef } from '@/types'
import { useGameStore } from '@/systems/store'
import { labelDistanceFactors } from '@/data/sceneLabels'
import { applyMoleculeMaterial, updateAnimatedMaterials } from '@/utils/materials'

interface MoleculeModelProps {
  molecule: MoleculeDef
  position: [number, number, number]
  scale?: number
  collectible?: boolean
  onCollect?: () => void
  spawnId?: string
}

export function MoleculeModel({
  molecule,
  position,
  scale = molecule.scale ?? 1,
  collectible = true,
  onCollect,
  spawnId,
}: MoleculeModelProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const [collected, setCollected] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const addToInventory = useGameStore((s) => s.addToInventory)
  const onMoleculeCollected = useGameStore((s) => s.onMoleculeCollected)
  const startDrag = useGameStore((s) => s.startDrag)
  const updateDrag = useGameStore((s) => s.updateDrag)
  const collectSpawnedMolecule = useGameStore((s) => s.collectSpawnedMolecule)
  const endDrag = useGameStore((s) => s.endDrag)
  const { gl } = useThree()

  const { scene } = useGLTF(`/assets/models/molecules/${molecule.modelFile}`)
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true)
    applyMoleculeMaterial(clone, molecule.color, molecule.glowColor)
    return clone
  }, [scene, molecule.color, molecule.glowColor])

  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const wasDragged = useRef(false)

  useFrame((state) => {
    if (!groupRef.current || collected) return
    const t = state.clock.elapsedTime
    updateAnimatedMaterials(groupRef.current, t)

    // Bob and rotate
    if (!isDragging) {
      groupRef.current.position.y = position[1] + Math.sin(t * 2) * 0.08 * scale
      groupRef.current.rotation.y += 0.02
    }

    // Scale pulse when hovered
    const baseScale = scale
    const targetScale = hovered ? baseScale * 1.2 : baseScale
    const currentScale = groupRef.current.scale.x
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1)
    groupRef.current.scale.setScalar(newScale)
  })

  const handlePointerDown = useCallback((e: any) => {
    if (!collectible || collected) return
    e.stopPropagation()
    dragStartRef.current = { x: e.clientX || e.nativeEvent?.clientX || 0, y: e.clientY || e.nativeEvent?.clientY || 0 }
    wasDragged.current = false

    const canvas = gl.domElement

    const onMove = (ev: PointerEvent) => {
      if (!dragStartRef.current) return
      const dx = ev.clientX - dragStartRef.current.x
      const dy = ev.clientY - dragStartRef.current.y
      if (!wasDragged.current && Math.sqrt(dx * dx + dy * dy) > 8) {
        wasDragged.current = true
        setIsDragging(true)
        startDrag(molecule.type, 'scene', ev.clientX, ev.clientY)
        document.body.style.cursor = 'grabbing'
      }
      if (wasDragged.current) {
        updateDrag(ev.clientX, ev.clientY)
      }
    }

    const onUp = (ev: PointerEvent) => {
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      document.body.style.cursor = 'default'

      if (wasDragged.current) {
        // Check if dropped over the bank
        const bankEl = document.querySelector('.item-bank-tray')
        if (bankEl) {
          const rect = bankEl.getBoundingClientRect()
          if (ev.clientX >= rect.left && ev.clientX <= rect.right &&
              ev.clientY >= rect.top && ev.clientY <= rect.bottom) {
            // Dropped on bank — collect!
            setCollected(true)
            addToInventory(molecule.type)
            onMoleculeCollected(molecule.type)
            if (spawnId) collectSpawnedMolecule(spawnId)
            onCollect?.()
          }
        }
        endDrag()
        setIsDragging(false)
      } else {
        setCollected(true)
        addToInventory(molecule.type)
        onMoleculeCollected(molecule.type)
        if (spawnId) collectSpawnedMolecule(spawnId)
        onCollect?.()
      }

      dragStartRef.current = null
      wasDragged.current = false
    }

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }, [collectible, collected, gl, molecule.type, addToInventory, onMoleculeCollected, collectSpawnedMolecule, spawnId, startDrag, updateDrag, endDrag, onCollect])

  if (collected) return null

  return (
    <group ref={groupRef} position={position}>
      <primitive
        object={clonedScene}
        scale={[scale, scale, scale]}
        onPointerDown={handlePointerDown}
        onPointerOver={() => {
          setHovered(true)
          document.body.style.cursor = 'grab'
        }}
        onPointerOut={() => {
          if (!isDragging) {
            setHovered(false)
            document.body.style.cursor = 'default'
          }
        }}
      />

      {/* Glow ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale, scale]}>
        <ringGeometry args={[0.25, 0.35, 32]} />
        <meshBasicMaterial
          color={molecule.glowColor}
          transparent
          opacity={hovered ? 0.6 : 0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Label */}
      {hovered && !isDragging && (
        <Html center distanceFactor={labelDistanceFactors.molecule} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(0,0,0,0.9), rgba(0,0,0,0.7))',
            color: molecule.color,
            padding: '5px 10px',
            borderRadius: '5px',
            fontSize: '11px',
            fontFamily: 'sans-serif',
            border: `1px solid ${molecule.color}40`,
            whiteSpace: 'nowrap',
          }}>
            {molecule.label}
            {molecule.description && (
              <div style={{
                fontSize: '10px',
                color: '#ccc',
                marginTop: '4px',
                maxWidth: '200px',
                whiteSpace: 'normal',
                lineHeight: 1.35,
              }}>
                {molecule.description}
              </div>
            )}
            <div style={{ fontSize: '10px', color: '#aaa', marginTop: '4px' }}>
              Click or drag to collect
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

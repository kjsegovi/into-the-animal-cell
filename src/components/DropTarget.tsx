import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { DropTargetDef } from '@/data/dropTargets'
import { useGameStore } from '@/systems/store'
import { labelDistanceFactors } from '@/data/sceneLabels'
import { OrganelleModel } from './OrganelleModel'

interface DropTargetProps {
  target: DropTargetDef
}

export function DropTarget({ target }: DropTargetProps) {
  const hitRef = useRef<THREE.Mesh>(null)
  const visualRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const dragging = useGameStore((s) => s.dragging)
  const questFlags = useGameStore((s) => s.questFlags)

  const isEnabled = !target.requiresFlag || questFlags[target.requiresFlag]
  const isBankDrag = dragging?.source === 'bank'

  useFrame((state) => {
    if (!visualRef.current) return
    if (target.visible || (isBankDrag && isEnabled)) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05
      visualRef.current.scale.setScalar(pulse)
    }
  })

  const showVisual = target.visible || (isBankDrag && isEnabled) || hovered

  return (
    <group position={target.position}>
      {/* Hit volume — must stay visible for raycasting (fully transparent) */}
      <mesh
        ref={hitRef}
        userData={{ dropTargetType: target.targetType, dropTargetId: target.id }}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (isBankDrag && isEnabled) setHovered(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          setHovered(false)
        }}
      >
        <sphereGeometry args={[target.radius ?? 1, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {showVisual && (
        <mesh ref={visualRef}>
          <sphereGeometry args={[target.radius ?? 1, 16, 16]} />
          <meshStandardMaterial
            color={hovered && isBankDrag ? '#00ff88' : '#4488ff'}
            emissive={hovered && isBankDrag ? '#00ff88' : '#2244aa'}
            emissiveIntensity={hovered ? 1.2 : 0.4}
            transparent
            opacity={0.35}
            wireframe={!hovered}
          />
        </mesh>
      )}

      {target.modelFile && isEnabled && (
        <OrganelleModel
          modelFile={target.modelFile}
          position={[0, 0, 0]}
          scale={target.modelScale ?? 0.3}
          label={target.label}
          interactive={false}
        />
      )}

      {showVisual && target.label && (
        <Html center distanceFactor={labelDistanceFactors.dropTarget} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(0, 40, 80, 0.85)',
            color: '#88ccff',
            padding: '3px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            fontFamily: 'sans-serif',
            whiteSpace: 'nowrap',
            border: '1px solid rgba(100, 200, 255, 0.4)',
          }}>
            {target.label}
            {isBankDrag && isEnabled && dragging && (
              <div style={{ fontSize: '10px', color: '#aaffcc', marginTop: '2px' }}>
                Drop {dragging.moleculeType} here
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  )
}

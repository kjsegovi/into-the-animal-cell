import { useRef, useState } from 'react'
import { useFrame, ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { HotspotDef, LocationId } from '@/types'
import { useGameStore } from '@/systems/store'
import { useAnchoredPosition } from '@/hooks/useAnchoredPosition'

interface HotspotProps {
  hotspot: HotspotDef
}

export function Hotspot({ hotspot }: HotspotProps) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const navigateTo = useGameStore((s) => s.navigateTo)
  const isTransitioning = useGameStore((s) => s.isTransitioning)
  const recordAction = useGameStore((s) => s.recordAction)

  const worldPosition = useAnchoredPosition(hotspot.anchor, hotspot.position)
  const baseY = worldPosition[1]

  useFrame((state) => {
    if (!meshRef.current || !ringRef.current || !groupRef.current) return
    const t = state.clock.elapsedTime

    const pulse = Math.sin(t * 3) * 0.1 + 1.0
    meshRef.current.scale.setScalar(hovered ? 1.4 : pulse)

    ringRef.current.rotation.y += 0.02
    ringRef.current.rotation.x = Math.sin(t) * 0.1

    // Bob only the Y offset from base position
    groupRef.current.position.set(
      worldPosition[0],
      baseY + Math.sin(t * 2) * 0.1,
      worldPosition[2]
    )
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (isTransitioning) return
    recordAction()
    navigateTo(hotspot.targetLocation as LocationId)
  }

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(false)
    document.body.style.cursor = 'default'
  }

  return (
    <group ref={groupRef} position={worldPosition}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color={hovered ? '#64C8FF' : '#3498DB'}
          emissive={hovered ? '#64C8FF' : '#1a5276'}
          emissiveIntensity={hovered ? 1.5 : 0.5}
          transparent
          opacity={0.85}
        />
      </mesh>

      <mesh
        ref={ringRef}
        rotation={[Math.PI / 2, 0, 0]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <torusGeometry args={[0.4, 0.03, 8, 32]} />
        <meshStandardMaterial
          color="#64C8FF"
          emissive="#64C8FF"
          emissiveIntensity={0.8}
          transparent
          opacity={0.6}
        />
      </mesh>

      <Html center distanceFactor={12} style={{ pointerEvents: 'none' }}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.75)',
          color: '#64C8FF',
          padding: '4px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          fontFamily: 'sans-serif',
          whiteSpace: 'nowrap',
          transform: 'translateY(-30px)',
          border: '1px solid rgba(100, 200, 255, 0.3)',
        }}>
          {hotspot.label}
        </div>
      </Html>
    </group>
  )
}

import { useRef, useState, useLayoutEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

const PORE_POSITIONS = Array.from({ length: 8 }, (_, i) => {
  const theta = (i / 8) * Math.PI * 2
  const phi = Math.PI * 0.4 + (i % 3) * 0.08
  const x = 5.1 * Math.sin(phi) * Math.cos(theta)
  const y = 5.1 * Math.cos(phi)
  const z = 5.1 * Math.sin(phi) * Math.sin(theta)
  return { x, y, z }
})

function NuclearPore({ x, y, z }: { x: number; y: number; z: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useLayoutEffect(() => {
    ref.current?.lookAt(0, 0, 0)
  }, [x, y, z])
  return (
    <mesh ref={ref} position={[x, y, z]}>
      <torusGeometry args={[0.4, 0.1, 8, 16]} />
      <meshStandardMaterial color="#ff9988" emissive="#ff6655" emissiveIntensity={0.3} />
    </mesh>
  )
}

export function ProceduralNucleus({
  position = [0, 2, -10] as [number, number, number],
  insideNucleus = false,
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += 0.002
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.05
  })

  return (
    <group position={position}>
      {!insideNucleus && (
        <mesh
          ref={meshRef}
          onPointerOver={() => { setHovered(true); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default' }}
        >
          <sphereGeometry args={[5, 64, 64]} />
          <meshStandardMaterial
            color="#cc3355"
            roughness={0.6}
            metalness={0.1}
            emissive="#661122"
            emissiveIntensity={0.3}
          />
        </mesh>
      )}

      {!insideNucleus && (
        <mesh>
          <sphereGeometry args={[5.2, 32, 32]} />
          <meshStandardMaterial
            color="#ff6688"
            transparent
            opacity={0.15}
            side={THREE.BackSide}
            emissive="#ff4466"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {!insideNucleus &&
        PORE_POSITIONS.map((pore, i) => (
          <NuclearPore key={i} x={pore.x} y={pore.y} z={pore.z} />
        ))}

      {insideNucleus && (
        <mesh>
          <sphereGeometry args={[5, 32, 32]} />
          <meshStandardMaterial
            color="#ff4466"
            transparent
            opacity={0.08}
            side={THREE.BackSide}
            emissive="#cc2244"
            emissiveIntensity={0.6}
          />
        </mesh>
      )}

      <pointLight color="#ffaa66" intensity={insideNucleus ? 1.5 : 0.8} distance={insideNucleus ? 20 : 12} />

      {hovered && (
        <Html center distanceFactor={15} style={{ pointerEvents: 'none' }}>
          <div style={{
            background: 'rgba(10, 8, 32, 0.9)',
            color: '#fff',
            padding: '10px 18px',
            borderRadius: '10px',
            fontSize: '14px',
            border: '1px solid rgba(180, 120, 255, 0.4)',
            boxShadow: '0 0 25px rgba(120, 60, 200, 0.3)',
          }}>
            <strong style={{ color: '#E0C0FF' }}>Nucleus</strong>
            <div style={{ fontSize: '11px', opacity: 0.75, marginTop: '4px', maxWidth: '220px' }}>
              Contains the cell&apos;s DNA and controls gene expression.
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

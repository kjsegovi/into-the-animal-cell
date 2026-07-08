import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/systems/store'

const EXTERIOR_LOCATIONS = new Set(['nervecell', 'cellsurface1'])

/**
 * Cell Environment — adapts lighting + background based on exterior vs interior.
 *
 * Exterior: dark reddish-brown tissue background, warm lighting
 * Interior: deep blue/purple cell interior, organelle accent lights, particles
 */
export function CellEnvironment() {
  const currentLocation = useGameStore((s) => s.currentLocation)
  const isExterior = EXTERIOR_LOCATIONS.has(currentLocation)

  return (
    <>
      {isExterior ? <ExteriorEnvironment /> : <InteriorEnvironment />}
    </>
  )
}

// ============================================
// EXTERIOR — reddish-brown tissue, like the Unity screenshot
// ============================================
function ExteriorEnvironment() {
  return (
    <>
      {/* Neutral ambient — keeps cell's natural color */}
      <ambientLight intensity={0.5} color="#D0C8D8" />

      {/* Key light — neutral white from above-right */}
      <directionalLight position={[10, 15, 10]} intensity={1.0} color="#FFEEDD" />

      {/* Fill light from below-left — cool to keep cell lavender */}
      <directionalLight position={[-8, -3, 8]} intensity={0.3} color="#9090B0" />

      {/* Subtle warm rim from behind for depth */}
      <directionalLight position={[0, 5, -10]} intensity={0.2} color="#DDA0A0" />

      {/* No fog or background for exterior — plain black */}
    </>
  )
}

function ExteriorParticles() {
  const particlesRef = useRef<THREE.Points>(null)
  const particleCount = 150
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60
    positions[i * 3 + 1] = Math.random() * 20 - 5
    positions[i * 3 + 2] = Math.random() * 40 + 10
    // Warm reddish tones
    colors[i * 3] = 0.6 + Math.random() * 0.3
    colors[i * 3 + 1] = 0.3 + Math.random() * 0.2
    colors[i * 3 + 2] = 0.2 + Math.random() * 0.15
  }

  useFrame((state) => {
    if (!particlesRef.current) return
    const t = state.clock.elapsedTime
    const posArr = particlesRef.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < particleCount; i++) {
      posArr[i * 3 + 1] += Math.sin(t * 0.2 + i * 0.5) * 0.001
      posArr[i * 3] += Math.cos(t * 0.15 + i * 0.3) * 0.001
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={particleCount} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} transparent opacity={0.35} sizeAttenuation depthWrite={false} vertexColors />
    </points>
  )
}

// ============================================
// INTERIOR — deep blue/purple, organelle accent lights, particles
// ============================================
function InteriorEnvironment() {
  const particlesRef = useRef<THREE.Points>(null)
  const particleCount = 400
  const positions = new Float32Array(particleCount * 3)
  const colors = new Float32Array(particleCount * 3)

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 50
    positions[i * 3 + 1] = Math.random() * 12 - 2
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60
    const warm = Math.random() > 0.5
    if (warm) {
      colors[i * 3] = 0.8 + Math.random() * 0.2
      colors[i * 3 + 1] = 0.5 + Math.random() * 0.3
      colors[i * 3 + 2] = 0.3 + Math.random() * 0.2
    } else {
      colors[i * 3] = 0.3 + Math.random() * 0.2
      colors[i * 3 + 1] = 0.6 + Math.random() * 0.3
      colors[i * 3 + 2] = 0.8 + Math.random() * 0.2
    }
  }

  useFrame((state) => {
    if (!particlesRef.current) return
    const t = state.clock.elapsedTime
    const posArr = particlesRef.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < particleCount; i++) {
      posArr[i * 3 + 1] += Math.sin(t * 0.3 + i * 0.7) * 0.002
      posArr[i * 3] += Math.cos(t * 0.2 + i * 0.5) * 0.001
      posArr[i * 3 + 2] += Math.sin(t * 0.15 + i * 0.3) * 0.001
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <>
      {/* Warm ambient */}
      <ambientLight intensity={0.5} color="#C8A0D0" />

      {/* Main key light */}
      <directionalLight position={[10, 20, 10]} intensity={1.0} color="#FFE8D0" />

      {/* Cool fill light */}
      <directionalLight position={[-10, -5, 15]} intensity={0.4} color="#4080FF" />

      {/* Back rim light */}
      <directionalLight position={[0, 5, -15]} intensity={0.3} color="#FF80C0" />

      {/* Organelle accent lights */}
      <pointLight position={[8, 3, 3]} intensity={0.6} color="#FF4040" distance={15} />
      <pointLight position={[0, 3, -10]} intensity={0.5} color="#FFD040" distance={12} />
      <pointLight position={[-8, 2, -3]} intensity={0.4} color="#40D0A0" distance={12} />
      <pointLight position={[5, 2, -6]} intensity={0.3} color="#8040FF" distance={10} />

      {/* Fog */}
      <fog attach="fog" args={['#0a0820', 15, 65]} />

      {/* Background sphere */}
      <mesh scale={[-120, -120, -120]}>
        <sphereGeometry args={[1, 64, 64]} />
        <shaderMaterial
          side={THREE.BackSide}
          uniforms={{
            uTopColor: { value: new THREE.Color('#0a0820') },
            uBottomColor: { value: new THREE.Color('#1a0a30') },
            uOffset: { value: 0.4 },
            uExponent: { value: 0.6 },
          }}
          vertexShader={`
            varying vec3 vWorldPosition;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldPosition = worldPosition.xyz;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform vec3 uTopColor;
            uniform vec3 uBottomColor;
            uniform float uOffset;
            uniform float uExponent;
            varying vec3 vWorldPosition;
            void main() {
              float h = normalize(vWorldPosition).y + uOffset;
              gl_FragColor = vec4(mix(uBottomColor, uTopColor, pow(max(h, 0.0), uExponent)), 1.0);
            }
          `}
        />
      </mesh>

      {/* Cytoplasm ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 5]} receiveShadow>
        <planeGeometry args={[80, 80, 32, 32]} />
        <meshStandardMaterial color="#4a1a5a" roughness={0.9} metalness={0.0} transparent opacity={0.3} />
      </mesh>

      {/* Floating particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={particleCount} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.08} transparent opacity={0.5} sizeAttenuation depthWrite={false} vertexColors />
      </points>
    </>
  )
}

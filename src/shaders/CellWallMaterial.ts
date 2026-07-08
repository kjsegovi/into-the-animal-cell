import * as THREE from 'three'
import { shaderMaterial } from '@react-three/drei'

/**
 * Cell Wall Shader — ported from Unity CellWall.shader
 * PBR-like with rim glow effect for the cell membrane
 */
export const CellWallMaterial = shaderMaterial(
  {
    uColor: new THREE.Color(0.4, 0.6, 0.8),
    uRimColor: new THREE.Color(0.2, 0.8, 1.0),
    uRimPower: 3.0,
    uOpacity: 0.6,
    uTime: 0,
    uMap: null as THREE.Texture | null,
  },
  // Vertex
  /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewDir = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  // Fragment
  /* glsl */ `
    uniform vec3 uColor;
    uniform vec3 uRimColor;
    uniform float uRimPower;
    uniform float uOpacity;
    uniform float uTime;
    uniform sampler2D uMap;

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;

    void main() {
      float rim = 1.0 - max(dot(vViewDir, vNormal), 0.0);
      rim = pow(rim, uRimPower);

      vec3 baseColor = uColor;
      vec3 finalColor = mix(baseColor, uRimColor, rim);

      // Subtle pulsing
      float pulse = sin(uTime * 0.5) * 0.05 + 1.0;
      finalColor *= pulse;

      gl_FragColor = vec4(finalColor, uOpacity + rim * 0.3);
    }
  `
)

/**
 * Rim Glow Shader — ported from Unity RimShaderGlow.shader
 * Used for highlighting interactive objects
 */
export const RimGlowMaterial = shaderMaterial(
  {
    uColor: new THREE.Color(1, 1, 1),
    uRimColor: new THREE.Color(0.3, 0.8, 1.0),
    uRimPower: 2.5,
    uGlowIntensity: 1.5,
    uOpacity: 0.8,
  },
  // Vertex
  /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vViewDir;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewDir = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  // Fragment
  /* glsl */ `
    uniform vec3 uColor;
    uniform vec3 uRimColor;
    uniform float uRimPower;
    uniform float uGlowIntensity;
    uniform float uOpacity;

    varying vec3 vNormal;
    varying vec3 vViewDir;

    void main() {
      float rim = 1.0 - max(dot(vViewDir, vNormal), 0.0);
      rim = pow(rim, uRimPower) * uGlowIntensity;

      vec3 finalColor = mix(uColor, uRimColor, rim);
      gl_FragColor = vec4(finalColor, uOpacity * rim);
    }
  `
)

/**
 * Molecule Shader — ported from Unity MoleculeShader.shader
 * PBR with configurable glow
 */
export const MoleculeMaterial = shaderMaterial(
  {
    uColor: new THREE.Color(1, 0.8, 0),
    uGlowColor: new THREE.Color(1, 0.5, 0),
    uGlowPower: 2.0,
    uGlowIntensity: 0.5,
    uTime: 0,
  },
  // Vertex
  /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewDir = normalize(-mvPosition.xyz);
      vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  // Fragment
  /* glsl */ `
    uniform vec3 uColor;
    uniform vec3 uGlowColor;
    uniform float uGlowPower;
    uniform float uGlowIntensity;
    uniform float uTime;

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;
    varying vec3 vWorldPos;

    void main() {
      // Basic diffuse lighting
      vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
      float diff = max(dot(vNormal, lightDir), 0.0) * 0.6 + 0.4;

      // Rim/glow
      float rim = 1.0 - max(dot(vViewDir, vNormal), 0.0);
      rim = pow(rim, uGlowPower) * uGlowIntensity;

      // Pulsing glow
      float pulse = sin(uTime * 2.0) * 0.15 + 1.0;

      vec3 baseColor = uColor * diff;
      vec3 glow = uGlowColor * rim * pulse;

      gl_FragColor = vec4(baseColor + glow, 1.0);
    }
  `
)

/**
 * DNA Shader — ported from Unity DNA.shader
 * Surface shader with ramp lighting
 */
export const DNAMaterial = shaderMaterial(
  {
    uColor: new THREE.Color(0.2, 0.4, 0.9),
    uRampColor: new THREE.Color(0.8, 0.3, 0.6),
    uNormalMap: null as THREE.Texture | null,
    uTime: 0,
  },
  // Vertex
  /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewDir = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  // Fragment
  /* glsl */ `
    uniform vec3 uColor;
    uniform vec3 uRampColor;
    uniform float uTime;

    varying vec3 vNormal;
    varying vec3 vViewDir;
    varying vec2 vUv;

    void main() {
      vec3 lightDir = normalize(vec3(0.5, 1.0, 0.3));
      float diff = max(dot(vNormal, lightDir), 0.0);

      // Ramp shading
      vec3 ramp = mix(uColor, uRampColor, diff);

      // Rim highlight
      float rim = 1.0 - max(dot(vViewDir, vNormal), 0.0);
      rim = pow(rim, 3.0) * 0.4;

      vec3 finalColor = ramp + vec3(rim);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
)

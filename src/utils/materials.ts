import * as THREE from 'three'
import {
  CellWallMaterial,
  DNAMaterial,
  MoleculeMaterial,
} from '@/shaders/CellWallMaterial'

const textureLoader = new THREE.TextureLoader()
const textureCache = new Map<string, THREE.Texture>()

const ORGANELLE_TEXTURES: Record<string, { map?: string; aoMap?: string }> = {
  'CellInnerWall.glb': { map: '/assets/textures/CellInnerWall.jpg' },
  'Mitochondria.glb': { aoMap: '/assets/textures/MitochondriaAO.png' },
  'Ribosome.glb': { aoMap: '/assets/textures/RibosomeAO.png' },
  'Golgi.glb': { aoMap: '/assets/textures/golgiAO.jpg' },
  'RoughER.glb': { aoMap: '/assets/textures/RoughERAO.jpg' },
  'Centriole.glb': { aoMap: '/assets/textures/centrioleAO.png' },
  'Vesicle.glb': { aoMap: '/assets/textures/vessleAO.png' },
  'DNA Ball.glb': {
    map: '/assets/textures/DNA Diffuse.png',
    aoMap: '/assets/textures/DNA Normal.png',
  },
}

const TEXTURE_URLS = [
  ...new Set(
    Object.values(ORGANELLE_TEXTURES).flatMap((entry) =>
      [entry.map, entry.aoMap].filter(Boolean) as string[]
    )
  ),
]

export function preloadTextures(): Promise<void[]> {
  return Promise.all(
    TEXTURE_URLS.map(
      (url) =>
        new Promise<void>((resolve, reject) => {
          if (textureCache.has(url)) {
            resolve()
            return
          }
          textureLoader.load(
            url,
            (texture) => {
              texture.colorSpace = THREE.SRGBColorSpace
              textureCache.set(url, texture)
              resolve()
            },
            undefined,
            reject
          )
        })
    )
  )
}

function getTexture(url: string): THREE.Texture | null {
  return textureCache.get(url) ?? null
}

function applyCellWallShader(mesh: THREE.Mesh, modelFile: string) {
  const isOuter = modelFile.includes('CellOuterWall')
  const material = new CellWallMaterial()
  material.uniforms.uColor.value.set(isOuter ? '#8090b0' : '#604878')
  material.uniforms.uRimColor.value.set(isOuter ? '#a0d0ff' : '#c080ff')
  material.uniforms.uOpacity.value = isOuter ? 0.55 : 0.45
  material.transparent = true
  material.side = THREE.DoubleSide
  mesh.material = material
}

function applyDNAShader(mesh: THREE.Mesh) {
  const material = new DNAMaterial()
  mesh.material = material
}

function applyStandardWithTextures(mesh: THREE.Mesh, modelFile: string) {
  const texEntry = ORGANELLE_TEXTURES[modelFile]
  if (!texEntry) return

  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  const nextMaterials = materials.map((source) => {
    const mat = (source as THREE.MeshStandardMaterial).clone?.() as THREE.MeshStandardMaterial
    if (!(mat instanceof THREE.MeshStandardMaterial)) {
      return new THREE.MeshStandardMaterial({ side: THREE.DoubleSide })
    }
    mat.side = THREE.DoubleSide
    if (texEntry.map) {
      const map = getTexture(texEntry.map)
      if (map) mat.map = map
    }
    if (texEntry.aoMap) {
      const aoMap = getTexture(texEntry.aoMap)
      if (aoMap) {
        mat.aoMap = aoMap
        mat.aoMapIntensity = 1
      }
    }
    return mat
  })
  mesh.material = nextMaterials.length === 1 ? nextMaterials[0] : nextMaterials
}

export function applyOrganelleMaterials(root: THREE.Object3D, modelFile: string) {
  const isCellWall =
    modelFile.includes('CellOuterWall') || modelFile.includes('CellInnerWall')
  const isDNA = modelFile.includes('DNA Ball')

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return

    if (isCellWall) {
      applyCellWallShader(child, modelFile)
      return
    }
    if (isDNA) {
      applyDNAShader(child)
      return
    }
    applyStandardWithTextures(child, modelFile)
  })
}

export function applyMoleculeMaterial(
  root: THREE.Object3D,
  color: string,
  glowColor: string
) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const material = new MoleculeMaterial()
    material.uniforms.uColor.value.set(color)
    material.uniforms.uGlowColor.value.set(glowColor)
    child.material = material
  })
}

export function updateAnimatedMaterials(root: THREE.Object3D, elapsedTime: number) {
  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const mat = child.material as THREE.ShaderMaterial
    if (mat?.uniforms?.uTime) {
      mat.uniforms.uTime.value = elapsedTime
    }
  })
}

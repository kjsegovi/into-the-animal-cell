import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const loader = new GLTFLoader()
const boundsCache = new Map<string, THREE.Box3>()

/** Load a GLB and return its axis-aligned bounding box in world space. */
export async function getModelBounds(
  modelFile: string,
  position: [number, number, number],
  scale: number
): Promise<THREE.Box3> {
  const key = `${modelFile}|${position.join(',')}|${scale}`
  const cached = boundsCache.get(key)
  if (cached) return cached.clone()

  return new Promise((resolve, reject) => {
    loader.load(
      `/assets/models/organelles/${modelFile}`,
      (gltf) => {
        const root = gltf.scene.clone(true)
        root.position.set(...position)
        root.scale.setScalar(scale)
        root.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(root)
        boundsCache.set(key, box.clone())
        resolve(box)
      },
      undefined,
      reject
    )
  })
}

export type SurfaceFace = 'front' | 'back' | 'top' | 'bottom' | 'left' | 'right'

/**
 * Compute a point on the surface of a bounding box.
 * "front" = facing the default camera direction (+Z viewer, so min Z face).
 */
export function getSurfacePoint(
  box: THREE.Box3,
  face: SurfaceFace,
  offset: [number, number] = [0, 0],
  outward = 0.4
): THREE.Vector3 {
  const center = box.getCenter(new THREE.Vector3())
  const size = box.getSize(new THREE.Vector3())

  const point = center.clone()

  switch (face) {
    case 'front':
      point.z = box.min.z - outward
      point.x += offset[0] * size.x * 0.5
      point.y += offset[1] * size.y * 0.5
      break
    case 'back':
      point.z = box.max.z + outward
      point.x += offset[0] * size.x * 0.5
      point.y += offset[1] * size.y * 0.5
      break
    case 'top':
      point.y = box.max.y + outward
      point.x += offset[0] * size.x * 0.5
      point.z += offset[1] * size.z * 0.5
      break
    case 'bottom':
      point.y = box.min.y - outward
      point.x += offset[0] * size.x * 0.5
      point.z += offset[1] * size.z * 0.5
      break
    case 'left':
      point.x = box.min.x - outward
      point.y += offset[0] * size.y * 0.5
      point.z += offset[1] * size.z * 0.5
      break
    case 'right':
      point.x = box.max.x + outward
      point.y += offset[0] * size.y * 0.5
      point.z += offset[1] * size.z * 0.5
      break
  }

  return point
}

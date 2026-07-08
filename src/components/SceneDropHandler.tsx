import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/systems/store'
import { MoleculeTargetType } from '@/types'
import { dropTargets } from '@/data/dropTargets'

export function SceneDropHandler() {
  const { camera, scene, gl } = useThree()
  const handleSceneDrop = useGameStore((s) => s.handleSceneDrop)

  useEffect(() => {
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerUp = (e: PointerEvent) => {
      const state = useGameStore.getState()
      const d = state.dragging
      if (!d || d.source !== 'bank') return

      const rect = gl.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(scene.children, true)

      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object
        while (obj) {
          const targetType = obj.userData?.dropTargetType as MoleculeTargetType | 'SignalReceptor' | undefined
          const dropTargetId = obj.userData?.dropTargetId as string | undefined
          if (targetType && dropTargetId) {
            const def = dropTargets.find((t) => t.id === dropTargetId)
            if (def?.requiresFlag && !state.questFlags[def.requiresFlag]) {
              break
            }
            handleSceneDrop(d.moleculeType, targetType)
            return
          }
          obj = obj.parent
        }
      }

      handleSceneDrop(d.moleculeType, '')
    }

    window.addEventListener('pointerup', handlePointerUp, true)
    return () => window.removeEventListener('pointerup', handlePointerUp, true)
  }, [camera, scene, gl, handleSceneDrop])

  return null
}

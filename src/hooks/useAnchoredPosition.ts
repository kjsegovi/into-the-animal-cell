import { useState, useEffect } from 'react'
import * as THREE from 'three'
import { HotspotAnchor } from '@/types'
import { getModelBounds, getSurfacePoint } from '@/utils/modelBounds'

export function useAnchoredPosition(
  anchor: HotspotAnchor | undefined,
  fallback: [number, number, number]
): [number, number, number] {
  const [position, setPosition] = useState<[number, number, number]>(fallback)

  useEffect(() => {
    if (!anchor) {
      setPosition(fallback)
      return
    }

    let cancelled = false
    getModelBounds(anchor.modelFile, anchor.position, anchor.scale)
      .then((box) => {
        if (cancelled) return
        const point = getSurfacePoint(
          box,
          anchor.face,
          anchor.offset ?? [0, 0],
          anchor.outward ?? 0.4
        )
        setPosition([point.x, point.y, point.z])
      })
      .catch(() => {
        if (!cancelled) setPosition(fallback)
      })

    return () => { cancelled = true }
  }, [
    anchor?.modelFile,
    anchor?.position[0],
    anchor?.position[1],
    anchor?.position[2],
    anchor?.scale,
    anchor?.face,
    anchor?.offset?.[0],
    anchor?.offset?.[1],
    anchor?.outward,
    fallback[0],
    fallback[1],
    fallback[2],
  ])

  return position
}

import { LocationId } from '@/types'

export interface NavigationSurface {
  targetLocation: LocationId
  prompt: string
  /** Invisible click sphere radius (world units) for reliable navigation from wide camera */
  hitRadius?: number
}

/**
 * Per-location clickable organelle surfaces for navigation.
 * Key: locationId -> modelFile -> navigation config
 */
export const navigationSurfaces: Partial<
  Record<LocationId, Partial<Record<string, NavigationSurface>>>
> = {
  nervecell: {
    'CellOuterWall.glb': {
      targetLocation: 'cellsurface1',
      prompt: 'Click to move closer to the cell surface',
      hitRadius: 8,
    },
  },
  cytosol1: {
    'CellInnerWall.glb': {
      targetLocation: 'cellsurface1',
      prompt: 'Click to return to the cell surface',
      hitRadius: 6,
    },
  },
}

export function getNavigationSurface(
  locationId: LocationId,
  modelFile: string
): NavigationSurface | undefined {
  return navigationSurfaces[locationId]?.[modelFile]
}

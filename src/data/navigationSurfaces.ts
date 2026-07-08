import { LocationId } from '@/types'

export interface NavigationSurface {
  targetLocation: LocationId
  prompt: string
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
    },
  },
  cytosol1: {
    'CellInnerWall.glb': {
      targetLocation: 'cellsurface1',
      prompt: 'Click to return to the cell surface',
    },
  },
}

export function getNavigationSurface(
  locationId: LocationId,
  modelFile: string
): NavigationSurface | undefined {
  return navigationSurfaces[locationId]?.[modelFile]
}

import { LocationId, LocationMoleculeSpawn } from '@/types'

/**
 * Per-location static molecule spawns (Unity scene placements).
 */
export const locationMoleculeSpawns: Partial<Record<LocationId, LocationMoleculeSpawn[]>> = {
  cellsurface1: [
    { type: 'Glucose', position: [2.2, 0.8, 18.2], scale: 0.55 },
    { type: 'SignalMolecule', position: [-1.8, 0.7, 18.4], scale: 0.5 },
  ],
  cytosol1: [
    { type: 'Glucose', position: [-3, 2, 5] },
    { type: 'ATP', position: [5, 2, 0] },
  ],
  cytosol_glycolysis: [
    { type: 'Pyruvate', position: [-4, 2, 9] },
    { type: 'Pyruvate', position: [-6, 2, 7] },
    { type: 'ATP', position: [-3, 2, 7] },
  ],
  nucleus: [
    { type: 'RNANerveFiring', position: [1, 2, -13] },
    { type: 'RNAInsulin', position: [-2, 2, -15] },
    { type: 'RNAHairPigmentation', position: [3, 2, -12] },
  ],
  mitochondria: [
    { type: 'ATP', position: [9, 2, 4] },
    { type: 'ATP', position: [7, 2, 2] },
  ],
}

import { OrganellePlacement } from '@/types'

/**
 * Organelle prefab placements in world space.
 * Mirrors Unity scene hierarchy — one entry per placed organelle model.
 */
export const exteriorOrganelles: OrganellePlacement[] = [
  {
    modelFile: 'CellOuterWall.glb',
    position: [0, 0, 20],
    rotation: [0, 0, 0],
    scale: 0.012,
    label: 'Cell Membrane',
    description:
      'The outer boundary of the cell. It controls what enters and exits, and protects the cell interior.',
  },
  {
    modelFile: 'Sheath.glb',
    position: [0, 5, 35],
    rotation: [0, 0, 0],
    scale: 0.008,
    label: 'Myelin Sheath',
    description: 'Insulates the nerve cell axon for faster signal transmission.',
  },
]

export const interiorOrganelles: OrganellePlacement[] = [
  {
    modelFile: 'CellInnerWall.glb',
    position: [0, -3, 5],
    rotation: [0, 0, 0],
    scale: 0.05,
    label: 'Cell Interior',
    description: 'The inner membrane surface of the cell.',
  },
  {
    modelFile: 'DNA Ball.glb',
    position: [0, 1, -13],
    rotation: [0, 0, 0],
    scale: 0.04,
    label: 'DNA',
    description: 'Deoxyribonucleic acid — the genetic blueprint of the cell.',
    rotateSpeed: 0.3,
  },
  {
    modelFile: 'rnaStrand.glb',
    position: [3, 1.5, -13],
    rotation: [0, 0.8, 0],
    scale: 0.12,
    label: 'RNA Strand',
    description: 'Carries genetic instructions from DNA to the ribosome.',
    bobSpeed: 1,
    bobAmount: 0.1,
  },
  {
    modelFile: 'Mitochondria.glb',
    position: [8, 1, 3],
    rotation: [0, -0.5, 0],
    scale: 0.6,
    label: 'Mitochondria',
    description: 'The powerhouse of the cell — converts food into ATP energy.',
  },
  {
    modelFile: 'Golgi.glb',
    position: [-8, 0, -3],
    rotation: [0, 0.3, 0],
    scale: 0.08,
    label: 'Golgi Apparatus',
    description: 'Packages and distributes proteins and lipids throughout the cell.',
  },
  {
    modelFile: 'RoughER.glb',
    position: [5, 0, -6],
    rotation: [0, -0.3, 0],
    scale: 0.1,
    label: 'Rough ER',
    description: 'Studded with ribosomes, folds and processes proteins.',
  },
  {
    modelFile: 'SmoothER.glb',
    position: [-5, 0, -5],
    rotation: [0, 0.6, 0],
    scale: 0.1,
    label: 'Smooth ER',
    description: 'Produces lipids and detoxifies chemicals.',
  },
  {
    modelFile: 'Ribosome.glb',
    position: [3, 0.5, -3],
    rotation: [0, 0, 0],
    scale: 3.0,
    label: 'Ribosome',
    description: 'Reads RNA to build proteins — the molecular machines of the cell.',
    bobSpeed: 0.8,
    bobAmount: 0.08,
  },
  {
    modelFile: 'Centriole.glb',
    position: [6, 0, -10],
    rotation: [0, 0.3, 0],
    scale: 1.2,
    label: 'Centriole',
    description: 'Organizes microtubules during cell division.',
  },
  {
    modelFile: 'Vesicle.glb',
    position: [-5, 0.5, 2],
    rotation: [0, 0, 0],
    scale: 0.5,
    label: 'Vesicle',
    description: 'Transport containers that move materials around the cell.',
    bobSpeed: 0.6,
    bobAmount: 0.12,
  },
]

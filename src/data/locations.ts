import { LocationDef } from '@/types'

/**
 * Location definitions — based on the Unity scene hierarchy and PDF walkthrough.
 *
 * The cell is laid out as a continuous 3D space. The camera moves between
 * locations by animating position/target. All organelles exist in the world
 * simultaneously — locations control which are highlighted and interactive.
 *
 * Coordinate system (matching Unity):
 * - The nerve cell exterior is at the "far" end (z = 40+)
 * - The cell surface (membrane) is around z = 20-30
 * - The cytosol interior is in the center (z = 0-15)
 * - The nucleus is deep inside (z = -5 to -15)
 * - Organelles are scattered around the cytosol
 */

export const locations: LocationDef[] = [
  // ============ EXTERIOR ============
  {
    id: 'nervecell',
    label: 'Nerve Cell',
    description: 'The exterior of the nerve cell. The cell is running low on energy.',
    cameraPosition: {
      // Wide establishing shot — full neuron visible (Unity quest-1 start)
      position: [0, 5, 48],
      target: [0, 0, 26],
      fov: 56,
    },
    organelles: ['CellOuterWall.glb', 'Sheath.glb'],
    hotspots: [],
  },

  // ============ CELL SURFACE ============
  {
    id: 'cellsurface1',
    label: 'Cell Surface',
    description: 'The surface of the cell membrane. Molecules enter and exit the cell here.',
    cameraPosition: {
      // Tight close-up on membrane proteins & molecules (Unity quest-1 end / quest-2 start)
      position: [0, 2.5, 20.2],
      target: [0.5, -0.3, 17.4],
      fov: 42,
    },
    organelles: ['CellOuterWall.glb'],
    hotspots: [],
  },

  // ============ CYTOSOL (MAIN INTERIOR) ============
  {
    id: 'cytosol1',
    label: 'Cytosol',
    description: 'The fluid interior of the cell, where many important reactions take place.',
    cameraPosition: {
      position: [0, 14, 20],
      target: [0, 0, -2],
      fov: 65,
    },
    organelles: [
      'CellInnerWall.glb',
      'Mitochondria.glb',
      'Golgi.glb',
      'RoughER.glb',
      'SmoothER.glb',
      'Ribosome.glb',
      'Centriole.glb',
      // Nucleus rendered procedurally (GLB is corrupt)
      'Vesicle.glb',
    ],
    hotspots: [
      { id: 'goto-glycolysis', label: 'Glycolysis Area', position: [-5, 1, 8], targetLocation: 'cytosol_glycolysis' },
      { id: 'goto-nucleus', label: 'Nucleus', position: [0, 2, -8], targetLocation: 'nucleusexterior' },
      { id: 'goto-mito', label: 'Mitochondria', position: [8, 1, 3], targetLocation: 'mitochondria' },
      { id: 'goto-golgi', label: 'Golgi Apparatus', position: [-8, 1, -3], targetLocation: 'golgi' },
      { id: 'goto-rougher', label: 'Rough ER', position: [5, 1, -6], targetLocation: 'rougher' },
      { id: 'goto-smoother', label: 'Smooth ER', position: [-5, 1, -5], targetLocation: 'smoother' },
      { id: 'goto-ribosome', label: 'Ribosome', position: [3, 1, -3], targetLocation: 'ribosome' },
      { id: 'goto-vesicle', label: 'Vesicle', position: [-5, 1, 2], targetLocation: 'vesicle' },
      { id: 'goto-centriole', label: 'Centriole', position: [6, 1, -10], targetLocation: 'centriole' },
    ],
  },

  // ============ GLYCOLYSIS ============
  {
    id: 'cytosol_glycolysis',
    label: 'Glycolysis',
    description: 'The area where glucose is broken down into pyruvate molecules.',
    cameraPosition: {
      position: [-5, 4, 12],
      target: [-5, 1, 8],
      fov: 50,
    },
    organelles: [],
    hotspots: [
      { id: 'goto-cytosol-from-glyc', label: 'Back to Cytosol', position: [-2, 1, 10], targetLocation: 'cytosol1' },
      { id: 'goto-mito-from-glyc', label: 'To Mitochondria', position: [4, 1, 5], targetLocation: 'mitochondria' },
    ],
  },

  // ============ NUCLEUS EXTERIOR ============
  {
    id: 'nucleusexterior',
    label: 'Nucleus Exterior',
    description: 'The outer surface of the nucleus, protected by the nuclear envelope.',
    cameraPosition: {
      position: [0, 10, 4],
      target: [0, 2, -10],
      fov: 55,
    },
    organelles: [], // Nucleus rendered procedurally
    hotspots: [
      { id: 'goto-nucleus-interior', label: 'Enter Nucleus', position: [0, 2, -10], targetLocation: 'nucleus' },
      { id: 'goto-cytosol-from-nuc', label: 'Back to Cytosol', position: [0, 2, 0], targetLocation: 'cytosol1' },
    ],
  },

  // ============ NUCLEUS INTERIOR ============
  {
    id: 'nucleus',
    label: 'Nucleus',
    description: 'Inside the nucleus where DNA is stored and transcription occurs.',
    cameraPosition: {
      position: [0, 6, -6],
      target: [0, 1, -13],
      fov: 55,
    },
    organelles: ['DNA Ball.glb', 'rnaStrand.glb'],
    hotspots: [
      { id: 'goto-nuc-exterior', label: 'Exit Nucleus', position: [0, 2, -8], targetLocation: 'nucleusexterior' },
    ],
  },

  // ============ MITOCHONDRIA ============
  {
    id: 'mitochondria',
    label: 'Mitochondria',
    description: 'The powerhouse of the cell. Converts food molecules into ATP energy.',
    cameraPosition: {
      position: [16, 8, 10],
      target: [8, 1, 3],
      fov: 50,
    },
    organelles: ['Mitochondria.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-mito', label: 'Back to Cytosol', position: [5, 1, 5], targetLocation: 'cytosol1' },
    ],
  },

  // ============ GOLGI ============
  {
    id: 'golgi',
    label: 'Golgi Apparatus',
    description: 'Packages and distributes proteins and lipids made by the cell.',
    cameraPosition: {
      position: [-16, 8, 4],
      target: [-8, 1, -3],
      fov: 50,
    },
    organelles: ['Golgi.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-golgi', label: 'Back to Cytosol', position: [-5, 1, 0], targetLocation: 'cytosol1' },
    ],
  },

  // ============ ROUGH ER ============
  {
    id: 'rougher',
    label: 'Rough ER',
    description: 'Studded with ribosomes, the rough ER helps fold and process proteins.',
    cameraPosition: {
      position: [12, 7, 0],
      target: [5, 1, -6],
      fov: 50,
    },
    organelles: ['RoughER.glb', 'Ribosome.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-rer', label: 'Back to Cytosol', position: [3, 1, -3], targetLocation: 'cytosol1' },
    ],
  },

  // ============ SMOOTH ER ============
  {
    id: 'smoother',
    label: 'Smooth ER',
    description: 'Produces lipids and detoxifies chemicals.',
    cameraPosition: {
      position: [-12, 7, 1],
      target: [-5, 1, -5],
      fov: 50,
    },
    organelles: ['SmoothER.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-ser', label: 'Back to Cytosol', position: [-3, 1, -2], targetLocation: 'cytosol1' },
    ],
  },

  // ============ RIBOSOME ============
  {
    id: 'ribosome',
    label: 'Ribosome',
    description: 'Reads RNA to build proteins — the molecular machines of the cell.',
    cameraPosition: {
      position: [8, 5, 2],
      target: [3, 0.5, -3],
      fov: 45,
    },
    organelles: ['Ribosome.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-ribo', label: 'Back to Cytosol', position: [1, 1, 0], targetLocation: 'cytosol1' },
    ],
  },

  // ============ VESICLE ============
  {
    id: 'vesicle',
    label: 'Vesicle',
    description: 'Transport containers that move materials around the cell.',
    cameraPosition: {
      position: [-10, 5, 7],
      target: [-5, 0.5, 2],
      fov: 45,
    },
    organelles: ['Vesicle.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-ves', label: 'Back to Cytosol', position: [-2, 1, 4], targetLocation: 'cytosol1' },
    ],
  },

  // ============ CENTRIOLE ============
  {
    id: 'centriole',
    label: 'Centriole',
    description: 'Organizes microtubules during cell division.',
    cameraPosition: {
      position: [13, 6, -5],
      target: [6, 0.5, -10],
      fov: 45,
    },
    organelles: ['Centriole.glb'],
    hotspots: [
      { id: 'goto-cytosol-from-cent', label: 'Back to Cytosol', position: [4, 1, -7], targetLocation: 'cytosol1' },
    ],
  },
]

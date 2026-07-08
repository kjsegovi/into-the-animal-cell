// ============================================
// Core Types for Into the Animal Cell
// Migrated from Unity C# to TypeScript
// ============================================

// --- Location Types ---
export type LocationId =
  | 'nervecell'
  | 'cellsurface1'
  | 'cytosol1'
  | 'cytosol_glycolysis'
  | 'nucleusexterior'
  | 'nucleus'
  | 'mitochondria'
  | 'golgi'
  | 'rougher'
  | 'smoother'
  | 'ribosome'
  | 'vesicle'
  | 'centriole'

export interface CameraPosition {
  position: [number, number, number]
  target: [number, number, number]
  fov?: number
}

export interface LocationDef {
  id: LocationId
  label: string
  description: string
  cameraPosition: CameraPosition
  organelles: string[]  // model filenames to show at this location
  hotspots: HotspotDef[]
}

export interface HotspotAnchor {
  modelFile: string
  position: [number, number, number]
  scale: number
  face: 'front' | 'back' | 'top' | 'bottom' | 'left' | 'right'
  /** Fractional offset on the face plane */
  offset?: [number, number]
  outward?: number
}

export interface HotspotDef {
  id: string
  label: string
  position: [number, number, number]
  targetLocation: LocationId
  /** When set, position is computed from the organelle model surface */
  anchor?: HotspotAnchor
  /** Hide floating hotspot — navigation handled by clickable surface instead */
  hidden?: boolean
}

// --- Molecule Types ---
export type MoleculeType =
  | 'Glucose'
  | 'ATP'
  | 'Pyruvate'
  | 'SignalMolecule'
  | 'RNA'
  | 'RNAInsulin'
  | 'RNANerveFiring'
  | 'RNAHairPigmentation'
  | 'RNADigestiveEnzyme'
  | 'RibosomeProteinProduct1'
  | 'RibosomeProteinProduct2'
  | 'RibosomeProteinProduct3'
  | 'RibosomeProteinProduct4'
  | 'EnergyMolecule'

export type MoleculeTargetType =
  | 'GlucoseChannel'
  | 'GlycolysisEnzyme'
  | 'Mitochondria'
  | 'Ribosome'
  | 'Vesicle'
  | 'AxonTerminal'
  | 'SignalReceptor'

export interface MoleculeDef {
  type: MoleculeType
  label: string
  modelFile: string
  description: string
  color: string
  glowColor: string
  /** Model scale multiplier (Unity localScale). Default 1. */
  scale?: number
}

/** World placement for an organelle prefab (Unity scene object). */
export interface OrganellePlacement {
  modelFile: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: number
  label: string
  description: string
  bobSpeed?: number
  bobAmount?: number
  rotateSpeed?: number
}

/** Static molecule spawn at a location (Unity scene placement). */
export interface LocationMoleculeSpawn {
  type: MoleculeType
  position: [number, number, number]
  scale?: number
}

// --- Quest Types ---
export interface QuestInfo {
  id: string
  prefab: string
  startingLocation: LocationId
  title: string
  description: string
  health: number
  completionValue: number
}

export interface QuestState {
  currentQuestIndex: number
  completedQuests: string[]
  questProgress: Record<string, number>
}

// --- Achievement Types ---
export interface AchievementInfo {
  id: string
  title: string
}

// --- Inventory Types ---
export interface InventoryItem {
  moleculeType: MoleculeType
  count: number
}

// --- Interaction Types ---
export interface TargetMessage {
  targetType: MoleculeTargetType | string
  title: string
  message: string
}

export interface MoleculeInteraction {
  moleculeType: MoleculeType
  defaultTitle: string
  defaultMessage: string
  targetMessages: TargetMessage[]
}

export interface InteractionData {
  noTargetTitle: string
  noTargetMessage: string
  defaultTitle: string
  defaultMessage: string
  moleculeInteractions: MoleculeInteraction[]
}

// --- HUD Types ---
export interface HudInfo {
  id: string
  title: string
  body: string
  position: [number, number, number]
  attachTo?: string
}

// --- Organelle Types ---
export type OrganelleType =
  | 'CellMembrane'
  | 'Cytoplasm'
  | 'Nucleus'
  | 'Mitochondria'
  | 'Ribosome'
  | 'RoughER'
  | 'SmoothER'
  | 'Golgi'
  | 'Vesicle'
  | 'Centriole'
  | 'DNABall'

export interface OrganelleInfo {
  type: OrganelleType
  name: string
  description: string
  function1: string
  function2: string
}

// --- App State ---
export interface SimState {
  currentLocation: LocationId
  questState: QuestState
  inventory: InventoryItem[]
  achievements: string[]
  health: number
  visitedLocations: LocationId[]
}

import { LocationId, MoleculeTargetType } from '@/types'

export interface DropTargetDef {
  id: string
  targetType: MoleculeTargetType | 'SignalReceptor'
  locationId: LocationId
  position: [number, number, number]
  radius?: number
  modelFile?: string
  modelScale?: number
  label?: string
  /** Quest flag required for this target to be active */
  requiresFlag?: string
  visible?: boolean
}

export const dropTargets: DropTargetDef[] = [
  {
    id: 'signal-receptor',
    targetType: 'SignalReceptor',
    locationId: 'cellsurface1',
    position: [-1, -0.5, 16.5],
    radius: 0.65,
    label: 'Signal Receptor',
    visible: true,
  },
  {
    id: 'glucose-channel',
    targetType: 'GlucoseChannel',
    locationId: 'cellsurface1',
    position: [2.5, -0.5, 16.5],
    radius: 0.65,
    modelFile: 'calcium_channel.glb',
    modelScale: 0.18,
    label: 'Glucose Channel (cell entry)',
    requiresFlag: 'channelOpen',
    visible: true,
  },
  {
    id: 'glycolysis-enzyme',
    targetType: 'GlycolysisEnzyme',
    locationId: 'cytosol_glycolysis',
    position: [-5, 1.5, 8],
    radius: 1.2,
    label: 'Glycolysis Enzyme',
    visible: true,
  },
  {
    id: 'mitochondria-drop',
    targetType: 'Mitochondria',
    locationId: 'mitochondria',
    position: [8, 1.5, 3],
    radius: 1.5,
    label: 'Mitochondria',
    visible: false,
  },
  {
    id: 'ribosome-drop',
    targetType: 'Ribosome',
    locationId: 'ribosome',
    position: [3, 1, -3],
    radius: 1.2,
    label: 'Ribosome',
    visible: false,
  },
  {
    id: 'axon-terminal',
    targetType: 'AxonTerminal',
    locationId: 'nervecell',
    position: [0, -1, 32],
    radius: 1.0,
    label: 'Axon Tunnel',
    visible: true,
  },
]

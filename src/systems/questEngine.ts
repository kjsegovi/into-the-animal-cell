import { MoleculeType, MoleculeTargetType, LocationId } from '@/types'
import { quests } from '@/data/quests'

export interface QuestDropResult {
  valid: boolean
  title?: string
  message?: string
  alertType?: 'success' | 'hint' | 'error'
  removeFromInventory?: boolean
  setFlag?: string
  spawnMolecules?: Array<{ type: MoleculeType; locationId: string; position: [number, number, number] }>
  completeQuest?: boolean
  setProgress?: number
  unlockAchievement?: string
  /** After a successful action, move the camera to this location (same world). */
  navigateToLocation?: LocationId
  navigateDelayMs?: number
}

type QuestContext = {
  currentQuestIndex: number
  questFlags: Record<string, boolean>
  currentLocation: string
  visitedLocations: string[]
}

export function evaluateQuestDrop(
  moleculeType: MoleculeType,
  targetType: MoleculeTargetType | 'SignalReceptor' | '',
  ctx: QuestContext
): QuestDropResult {
  const quest = quests[ctx.currentQuestIndex]
  if (!quest) return { valid: false }

  // Quest 2: Bring food into cell
  if (quest.id === 'animalcell-quest-bringfoodintocell') {
    if (targetType === 'SignalReceptor' && moleculeType === 'SignalMolecule') {
      return {
        valid: true,
        title: 'Channel Open!',
        message: 'The cell channel is open. Now get the food molecule into the cell!',
        alertType: 'success',
        removeFromInventory: true,
        setFlag: 'channelOpen',
        setProgress: 0.5,
      }
    }
    if (targetType === 'GlucoseChannel' && moleculeType === 'Glucose') {
      if (!ctx.questFlags.channelOpen) {
        return {
          valid: false,
          title: 'Not Yet',
          message: 'You need to open the cell channel first. Try using the signal molecule.',
          alertType: 'hint',
        }
      }
      return {
        valid: true,
        title: 'Food Entering!',
        message: 'The glucose is passing through the channel. Follow it into the cell!',
        alertType: 'success',
        removeFromInventory: true,
        completeQuest: true,
        setProgress: 1,
        navigateToLocation: 'cytosol1',
        navigateDelayMs: 2200,
      }
    }
  }

  // Quest 3: Break down food
  if (quest.id === 'animalcell-quest-breakdownfoodmolecules1') {
    if (targetType === 'GlycolysisEnzyme' && moleculeType === 'Glucose') {
      return {
        valid: true,
        title: 'Glycolysis!',
        message: 'The glucose is being broken down into pyruvate molecules. Collect them!',
        alertType: 'success',
        removeFromInventory: true,
        completeQuest: true,
        setProgress: 1,
        spawnMolecules: [
          { type: 'Pyruvate', locationId: 'cytosol_glycolysis', position: [-4, 2, 9] },
          { type: 'Pyruvate', locationId: 'cytosol_glycolysis', position: [-6, 2, 7] },
        ],
      }
    }
  }

  // Quest 4: Generate energy
  if (quest.id === 'animalcell-quest-generateenergyforcell') {
    if (targetType === 'Mitochondria' && moleculeType === 'Pyruvate') {
      return {
        valid: true,
        title: 'Energy Produced!',
        message: 'The mitochondria converted pyruvate into ATP energy. Collect the ATP molecules!',
        alertType: 'success',
        removeFromInventory: true,
        completeQuest: true,
        setProgress: 1,
        spawnMolecules: [
          { type: 'ATP', locationId: 'mitochondria', position: [9, 2, 4] },
          { type: 'ATP', locationId: 'mitochondria', position: [7, 2, 2] },
          { type: 'ATP', locationId: 'mitochondria', position: [8, 2.5, 3] },
        ],
      }
    }
  }

  // Quest 6: Build proteins
  if (quest.id === 'animalcell-quest-buildproteinsfornervefire') {
    if (targetType === 'Ribosome' && moleculeType === 'RNANerveFiring') {
      return {
        valid: true,
        title: 'RNA Loaded!',
        message: 'Now drop ATP on the ribosome to power protein synthesis.',
        alertType: 'success',
        removeFromInventory: true,
        setFlag: 'ribosomeRnaLoaded',
        setProgress: 0.5,
      }
    }
    if (targetType === 'Ribosome' && moleculeType === 'ATP' && ctx.questFlags.ribosomeRnaLoaded) {
      return {
        valid: true,
        title: 'Protein Built!',
        message: 'The ribosome produced a protein needed for nerve firing. Collect it!',
        alertType: 'success',
        removeFromInventory: true,
        completeQuest: true,
        setProgress: 1,
        setFlag: 'ribosomeRnaLoaded',
        spawnMolecules: [
          { type: 'RibosomeProteinProduct1', locationId: 'ribosome', position: [4, 2, -2] },
        ],
      }
    }
    if (targetType === 'Ribosome' && moleculeType === 'ATP' && !ctx.questFlags.ribosomeRnaLoaded) {
      return {
        valid: false,
        title: 'Close!',
        message: 'Before it can use energy, the ribosome needs genetic material.',
        alertType: 'hint',
      }
    }
  }

  // Quest 7: Fire the nerve
  if (quest.id === 'animalcell-quest-makenervefire') {
    if (targetType === 'AxonTerminal' && moleculeType === 'RibosomeProteinProduct1') {
      return {
        valid: true,
        title: 'Nerve Firing!',
        message: 'The proteins have been released! The nerve cell is firing!',
        alertType: 'success',
        removeFromInventory: true,
        completeQuest: true,
        setProgress: 1,
      }
    }
  }

  return { valid: false }
}

export function evaluateLocationQuest(
  locationId: string,
  ctx: QuestContext
): QuestDropResult | null {
  const quest = quests[ctx.currentQuestIndex]
  if (!quest) return null

  // Quest 1: Get to cell surface
  if (quest.id === 'animalcell-quest-gettocellsurface' && locationId === 'cellsurface1') {
    return {
      valid: true,
      title: 'Cell Surface',
      message: 'Hover over the membrane to learn about it. Collect molecules and drag them to the item bank.',
      alertType: 'success',
      completeQuest: true,
      setProgress: 1,
    }
  }

  // Quest 5: Get nerve RNA — entering nucleus and collecting happens via molecule collection
  if (
    quest.id === 'animalcell-quest-neurotransmitterblueprints' &&
    locationId === 'nucleus' &&
    !ctx.questFlags.visitedNucleusInterior
  ) {
    return {
      valid: true,
      setFlag: 'visitedNucleusInterior',
      setProgress: 0.5,
    }
  }

  return null
}

export function evaluateMoleculeCollection(
  moleculeType: MoleculeType,
  ctx: QuestContext
): QuestDropResult | null {
  const quest = quests[ctx.currentQuestIndex]
  if (!quest) return null

  if (
    quest.id === 'animalcell-quest-neurotransmitterblueprints' &&
    moleculeType === 'RNANerveFiring'
  ) {
    return {
      valid: true,
      title: 'Blueprint Found!',
      message: 'You found the genetic material needed for nerve signal transmission.',
      alertType: 'success',
      completeQuest: true,
      setProgress: 1,
    }
  }

  return null
}

const ORGANELLE_LOCATIONS = [
  'mitochondria', 'golgi', 'rougher', 'smoother', 'ribosome', 'vesicle', 'centriole', 'nucleus', 'nucleusexterior',
]

export function checkVisitAchievements(visitedLocations: string[]): string | null {
  const visitedOrganelles = ORGANELLE_LOCATIONS.filter((l) => visitedLocations.includes(l))
  if (visitedOrganelles.length >= ORGANELLE_LOCATIONS.length) {
    return 'animalcell-ach-visitallorganelles'
  }
  return null
}

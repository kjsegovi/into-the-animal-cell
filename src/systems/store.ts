import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  LocationId,
  MoleculeType,
  SimState,
} from '@/types'
import { quests } from '@/data/quests'
import { interactions } from '@/data/interactions'
import {
  evaluateQuestDrop,
  evaluateLocationQuest,
  evaluateMoleculeCollection,
  checkVisitAchievements,
} from '@/systems/questEngine'

export interface SpawnedMolecule {
  id: string
  type: MoleculeType
  locationId: string
  position: [number, number, number]
  collected: boolean
}

interface GameStore extends SimState {
  navigateTo: (location: LocationId) => void
  isTransitioning: boolean
  setTransitioning: (v: boolean) => void
  cameraResetKey: number

  currentQuest: () => typeof quests[number] | null
  completeQuest: () => void
  setQuestProgress: (questId: string, progress: number) => void
  questFlags: Record<string, boolean>

  addToInventory: (moleculeType: MoleculeType) => void
  removeFromInventory: (moleculeType: MoleculeType) => void
  hasInInventory: (moleculeType: MoleculeType) => boolean
  selectedMolecule: MoleculeType | null
  setSelectedMolecule: (m: MoleculeType | null) => void
  spawnedMolecules: SpawnedMolecule[]
  collectSpawnedMolecule: (id: string) => void

  unlockAchievement: (id: string) => void
  hasAchievement: (id: string) => boolean

  setHealth: (h: number) => void
  addHealth: (delta: number) => void

  activeHud: string | null
  setActiveHud: (id: string | null) => void
  showQuestBox: boolean
  setShowQuestBox: (v: boolean) => void
  alertMessage: { title: string; message: string; type?: 'success' | 'hint' | 'error' } | null
  setAlertMessage: (msg: { title: string; message: string; type?: 'success' | 'hint' | 'error' } | null) => void

  dragging: { moleculeType: MoleculeType; source: 'bank' | 'scene'; x: number; y: number } | null
  startDrag: (moleculeType: MoleculeType, source: 'bank' | 'scene', x: number, y: number) => void
  updateDrag: (x: number, y: number) => void
  endDrag: () => void

  tryDropMolecule: (moleculeType: MoleculeType, targetType: string) => { title: string; message: string } | null
  handleSceneDrop: (moleculeType: MoleculeType, targetType: string) => void
  onMoleculeCollected: (moleculeType: MoleculeType) => void

  hintsUsed: Record<string, number>
  useHint: () => void
  lastActionAt: number
  recordAction: () => void

  cellMapProgress: Record<string, { placed: boolean; titleCorrect: boolean; func1Correct: boolean; func2Correct: boolean }>
  setCellMapSlot: (organelleId: string, update: Partial<GameStore['cellMapProgress'][string]>) => void
  cellMapMistakes: number
  addCellMapMistake: () => void

  proteinsMade: number
  recordProteinMade: () => void
  collectedGenes: string[]

  resetGame: () => void
}

const initialState: SimState = {
  currentLocation: 'nervecell',
  questState: {
    currentQuestIndex: 0,
    completedQuests: [],
    questProgress: {},
  },
  inventory: [],
  achievements: [],
  health: 0.6,
  visitedLocations: ['nervecell'],
}

const runtimeDefaults = {
  isTransitioning: false,
  cameraResetKey: 0,
  selectedMolecule: null,
  activeHud: null,
  showQuestBox: true,
  alertMessage: null,
  dragging: null as GameStore['dragging'],
  questFlags: {} as Record<string, boolean>,
  spawnedMolecules: [] as SpawnedMolecule[],
  hintsUsed: {} as Record<string, number>,
  lastActionAt: Date.now(),
  cellMapProgress: {} as GameStore['cellMapProgress'],
  cellMapMistakes: 0,
  proteinsMade: 0,
  collectedGenes: [] as string[],
}

function applyQuestResult(
  set: (partial: Partial<GameStore> | ((s: GameStore) => Partial<GameStore>)) => void,
  get: () => GameStore,
  result: ReturnType<typeof evaluateQuestDrop>,
  moleculeType?: MoleculeType
) {
  const state = get()
  const updates: Partial<GameStore> = { lastActionAt: Date.now() }

  if (result.title && result.message) {
    updates.alertMessage = {
      title: result.title,
      message: result.message,
      type: result.alertType ?? 'hint',
    }
  }

  if (result.setFlag) {
    updates.questFlags = { ...state.questFlags, [result.setFlag]: true }
  }

  if (result.removeFromInventory && moleculeType) {
    const inv = state.inventory
      .map((i) => (i.moleculeType === moleculeType ? { ...i, count: i.count - 1 } : i))
      .filter((i) => i.count > 0)
    updates.inventory = inv
  }

  if (result.spawnMolecules) {
    const newSpawns = result.spawnMolecules.map((m, i) => ({
      id: `spawn-${Date.now()}-${i}`,
      type: m.type,
      locationId: m.locationId,
      position: m.position,
      collected: false,
    }))
    updates.spawnedMolecules = [...state.spawnedMolecules, ...newSpawns]
  }

  if (result.setProgress !== undefined) {
    const quest = quests[state.questState.currentQuestIndex]
    if (quest) {
      updates.questState = {
        ...state.questState,
        questProgress: { ...state.questState.questProgress, [quest.id]: result.setProgress },
      }
    }
  }

  if (result.unlockAchievement) {
    if (!state.achievements.includes(result.unlockAchievement)) {
      updates.achievements = [...state.achievements, result.unlockAchievement]
    }
  }

  set(updates)

  if (result.completeQuest) {
    get().completeQuest()
  }

  if (result.navigateToLocation) {
    const delay = result.navigateDelayMs ?? 1500
    const location = result.navigateToLocation
    setTimeout(() => {
      get().navigateTo(location)
    }, delay)
  }
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      ...runtimeDefaults,

      navigateTo: (location) => {
        const state = get()
        if (state.isTransitioning) return

        const visited = state.visitedLocations.includes(location)
          ? state.visitedLocations
          : [...state.visitedLocations, location]

        set({
          isTransitioning: true,
          currentLocation: location,
          visitedLocations: visited,
          lastActionAt: Date.now(),
        })

        const locResult = evaluateLocationQuest(location, {
          currentQuestIndex: state.questState.currentQuestIndex,
          questFlags: state.questFlags,
          currentLocation: location,
          visitedLocations: visited,
        })
        if (locResult?.valid) {
          applyQuestResult(set, get, locResult)
        }

        const ach = checkVisitAchievements(visited)
        if (ach && !state.achievements.includes(ach)) {
          set({ achievements: [...get().achievements, ach] })
        }
      },

      setTransitioning: (v) => set({ isTransitioning: v }),

      currentQuest: () => {
        const { questState } = get()
        if (questState.currentQuestIndex >= quests.length) return null
        return quests[questState.currentQuestIndex]
      },

      completeQuest: () => {
        const state = get()
        const quest = quests[state.questState.currentQuestIndex]
        if (!quest) return
        const nextIndex = state.questState.currentQuestIndex + 1
        const nextQuest = quests[nextIndex]
        set({
          questState: {
            ...state.questState,
            currentQuestIndex: nextIndex,
            completedQuests: [...state.questState.completedQuests, quest.id],
            questProgress: { ...state.questState.questProgress, [quest.id]: 1 },
          },
          health: nextQuest ? nextQuest.health : 1.0,
          showQuestBox: true,
          lastActionAt: Date.now(),
        })
      },

      setQuestProgress: (questId, progress) => {
        const state = get()
        set({
          questState: {
            ...state.questState,
            questProgress: { ...state.questState.questProgress, [questId]: progress },
          },
        })
      },

      addToInventory: (moleculeType) => {
        const state = get()
        const existing = state.inventory.find((i) => i.moleculeType === moleculeType)
        if (existing) {
          set({
            inventory: state.inventory.map((i) =>
              i.moleculeType === moleculeType ? { ...i, count: i.count + 1 } : i
            ),
            lastActionAt: Date.now(),
          })
        } else {
          set({
            inventory: [...state.inventory, { moleculeType, count: 1 }],
            lastActionAt: Date.now(),
          })
        }
      },

      removeFromInventory: (moleculeType) => {
        const state = get()
        set({
          inventory: state.inventory
            .map((i) => (i.moleculeType === moleculeType ? { ...i, count: i.count - 1 } : i))
            .filter((i) => i.count > 0),
        })
      },

      hasInInventory: (moleculeType) => {
        return get().inventory.some((i) => i.moleculeType === moleculeType && i.count > 0)
      },

      setSelectedMolecule: (m) => set({ selectedMolecule: m }),

      collectSpawnedMolecule: (id) => {
        set({
          spawnedMolecules: get().spawnedMolecules.map((m) =>
            m.id === id ? { ...m, collected: true } : m
          ),
        })
      },

      unlockAchievement: (id) => {
        const state = get()
        if (!state.achievements.includes(id)) {
          set({ achievements: [...state.achievements, id] })
        }
      },

      hasAchievement: (id) => get().achievements.includes(id),

      setHealth: (h) => set({ health: Math.max(0, Math.min(1, h)) }),
      addHealth: (delta) => {
        const state = get()
        set({ health: Math.max(0, Math.min(1, state.health + delta)) })
      },

      setActiveHud: (id) => set({ activeHud: id }),
      setShowQuestBox: (v) => set({ showQuestBox: v }),
      setAlertMessage: (msg) => set({ alertMessage: msg }),

      startDrag: (moleculeType, source, x, y) =>
        set({ dragging: { moleculeType, source, x, y } }),
      updateDrag: (x, y) => {
        const d = get().dragging
        if (d) set({ dragging: { ...d, x, y } })
      },
      endDrag: () => set({ dragging: null }),

      tryDropMolecule: (moleculeType, targetType) => {
        if (!targetType) {
          return { title: interactions.noTargetTitle, message: interactions.noTargetMessage }
        }
        const moleculeInteraction = interactions.moleculeInteractions.find(
          (m) => m.moleculeType === moleculeType
        )
        if (!moleculeInteraction) {
          return { title: interactions.defaultTitle, message: interactions.defaultMessage }
        }
        const targetMsg = moleculeInteraction.targetMessages.find(
          (t) => t.targetType === targetType
        )
        if (targetMsg?.title) {
          return { title: targetMsg.title, message: targetMsg.message }
        }
        return {
          title: moleculeInteraction.defaultTitle,
          message: moleculeInteraction.defaultMessage,
        }
      },

      handleSceneDrop: (moleculeType, targetType) => {
        const state = get()
        set({ dragging: null, lastActionAt: Date.now() })

        const RNA_TYPES: MoleculeType[] = [
          'RNA',
          'RNAInsulin',
          'RNANerveFiring',
          'RNAHairPigmentation',
          'RNADigestiveEnzyme',
        ]
        if (targetType === 'Ribosome' && RNA_TYPES.includes(moleculeType)) {
          get().recordProteinMade()
        }

        const ctx = {
          currentQuestIndex: state.questState.currentQuestIndex,
          questFlags: state.questFlags,
          currentLocation: state.currentLocation,
          visitedLocations: state.visitedLocations,
        }

        const result = evaluateQuestDrop(moleculeType, targetType as any, ctx)

        if (result.valid) {
          applyQuestResult(set, get, result, moleculeType)
          return
        }

        if (result.title && result.message) {
          set({
            alertMessage: {
              title: result.title,
              message: result.message,
              type: result.alertType ?? 'hint',
            },
          })
          return
        }

        if (!targetType) return

        const hint = get().tryDropMolecule(moleculeType, targetType)
        if (hint) {
          set({
            alertMessage: {
              title: hint.title,
              message: hint.message,
              type: result.alertType ?? 'hint',
            },
          })
        }
      },

      onMoleculeCollected: (moleculeType) => {
        const state = get()
        const result = evaluateMoleculeCollection(moleculeType, {
          currentQuestIndex: state.questState.currentQuestIndex,
          questFlags: state.questFlags,
          currentLocation: state.currentLocation,
          visitedLocations: state.visitedLocations,
        })
        if (result?.valid) {
          applyQuestResult(set, get, result, moleculeType)
        }

        const GENE_RNAS = ['RNAInsulin', 'RNANerveFiring', 'RNAHairPigmentation'] as const
        if ((GENE_RNAS as readonly string[]).includes(moleculeType)) {
          const collected = state.collectedGenes.includes(moleculeType)
            ? state.collectedGenes
            : [...state.collectedGenes, moleculeType]
          const updates: Partial<GameStore> = {
            collectedGenes: collected,
            lastActionAt: Date.now(),
          }
          if (
            collected.length >= GENE_RNAS.length &&
            !state.achievements.includes('animalcell-ach-visitallgenes')
          ) {
            updates.achievements = [...state.achievements, 'animalcell-ach-visitallgenes']
          }
          set(updates)
        } else {
          set({ lastActionAt: Date.now() })
        }
      },

      hintsUsed: {},
      useHint: () => {
        const state = get()
        const quest = quests[state.questState.currentQuestIndex]
        if (!quest) return
        const used = state.hintsUsed[quest.id] ?? 0
        set({ hintsUsed: { ...state.hintsUsed, [quest.id]: used + 1 } })
      },

      lastActionAt: Date.now(),
      recordAction: () => set({ lastActionAt: Date.now() }),

      cellMapProgress: {},
      setCellMapSlot: (organelleId, update) => {
        const state = get()
        set({
          cellMapProgress: {
            ...state.cellMapProgress,
            [organelleId]: { ...state.cellMapProgress[organelleId], ...update },
          },
        })
      },
      cellMapMistakes: 0,
      addCellMapMistake: () => set({ cellMapMistakes: get().cellMapMistakes + 1 }),

      proteinsMade: 0,
      recordProteinMade: () => {
        const state = get()
        const next = state.proteinsMade + 1
        const updates: Partial<GameStore> = { proteinsMade: next, lastActionAt: Date.now() }
        if (
          next >= 3 &&
          !state.achievements.includes('animalcell-ach-makethreeproteins')
        ) {
          updates.achievements = [...state.achievements, 'animalcell-ach-makethreeproteins']
        }
        set(updates)
      },
      collectedGenes: [],

      resetGame: () => {
        set({
          ...initialState,
          ...runtimeDefaults,
          cameraResetKey: get().cameraResetKey + 1,
        })
      },
    }),
    {
      name: 'into-the-animal-cell-save',
      version: 4,
      partialize: (state) => ({
        currentLocation: state.currentLocation,
        questState: state.questState,
        inventory: state.inventory,
        achievements: state.achievements,
        health: state.health,
        visitedLocations: state.visitedLocations,
        questFlags: state.questFlags,
        hintsUsed: state.hintsUsed,
        cellMapProgress: state.cellMapProgress,
        cellMapMistakes: state.cellMapMistakes,
        proteinsMade: state.proteinsMade,
        collectedGenes: state.collectedGenes,
      }),
    }
  )
)

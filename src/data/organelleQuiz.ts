import { OrganelleType } from '@/types'

export interface OrganelleQuizEntry {
  id: OrganelleType
  title: string
  func1: string
  func2: string
  /** Position on the cell map diagram (percentage) */
  slotX: number
  slotY: number
  /** Which map slot accepts this organelle */
  slotId: string
}

export const organelleQuizEntries: OrganelleQuizEntry[] = [
  {
    id: 'CellMembrane',
    title: 'Cell Membrane',
    func1: 'Controls what enters and exits the cell',
    func2: 'Provides structural support',
    slotX: 50,
    slotY: 15,
    slotId: 'membrane',
  },
  {
    id: 'Nucleus',
    title: 'Nucleus',
    func1: 'Stores genetic material (DNA)',
    func2: 'Controls cell activities and gene expression',
    slotX: 50,
    slotY: 45,
    slotId: 'nucleus',
  },
  {
    id: 'Mitochondria',
    title: 'Mitochondria',
    func1: 'Produces ATP energy for the cell',
    func2: 'Site of cellular respiration',
    slotX: 72,
    slotY: 55,
    slotId: 'mitochondria',
  },
  {
    id: 'Ribosome',
    title: 'Ribosome',
    func1: 'Builds proteins from RNA instructions',
    func2: 'Site of protein synthesis',
    slotX: 65,
    slotY: 38,
    slotId: 'ribosome',
  },
  {
    id: 'RoughER',
    title: 'Rough Endoplasmic Reticulum',
    func1: 'Folds and processes proteins',
    func2: 'Studded with ribosomes',
    slotX: 75,
    slotY: 30,
    slotId: 'rougher',
  },
  {
    id: 'SmoothER',
    title: 'Smooth Endoplasmic Reticulum',
    func1: 'Produces lipids',
    func2: 'Detoxifies chemicals',
    slotX: 28,
    slotY: 35,
    slotId: 'smoother',
  },
  {
    id: 'Golgi',
    title: 'Golgi Apparatus',
    func1: 'Packages and ships proteins',
    func2: 'Modifies lipids and proteins',
    slotX: 25,
    slotY: 55,
    slotId: 'golgi',
  },
  {
    id: 'Vesicle',
    title: 'Vesicle',
    func1: 'Transports materials within the cell',
    func2: 'Stores and moves molecules',
    slotX: 35,
    slotY: 65,
    slotId: 'vesicle',
  },
  {
    id: 'Centriole',
    title: 'Centriole',
    func1: 'Organizes microtubules',
    func2: 'Helps with cell division',
    slotX: 60,
    slotY: 68,
    slotId: 'centriole',
  },
]

export const wrongAnswerPool = [
  'Produces hormones',
  'Digests waste materials',
  'Stores water',
  'Generates light',
  'Absorbs sunlight',
  'Creates cell walls',
  'Filters blood',
  'Contracts muscles',
]

export function getRandomizedOptions(correct: string, count = 4): string[] {
  const wrong = wrongAnswerPool
    .filter((w) => w !== correct)
    .sort(() => Math.random() - 0.5)
    .slice(0, count - 1)
  const options = [...wrong, correct].sort(() => Math.random() - 0.5)
  return options
}

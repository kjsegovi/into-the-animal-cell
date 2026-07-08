import { quests } from '@/data/quests'

export const questHints: Record<string, string[]> = {
  'animalcell-quest-gettocellsurface': [
    'The cell needs energy to fire. Start by exploring the cell surface.',
    'Click the cell body — the camera will move closer to the membrane.',
    'Hover over the membrane to read about it. Collect any molecules you find.',
  ],
  'animalcell-quest-bringfoodintocell': [
    'Cells need food molecules to produce energy.',
    'Hover over glucose to read about it, then click or drag it into the item bank.',
    'Use the signal molecule on the receptor to open the glucose channel.',
    'Drag glucose from the item bank to the glucose channel — the camera will follow it inside the cell.',
  ],
  'animalcell-quest-breakdownfoodmolecules1': [
    'Food molecules must be broken down before the cell can use them.',
    'Navigate to the Glycolysis area from the cytosol.',
    'Drag a Glucose molecule from your item bank onto the glycolysis enzyme.',
  ],
  'animalcell-quest-generateenergyforcell': [
    'Smaller food molecules can be converted into cellular energy.',
    'Go to the Mitochondria location inside the cell.',
    'Drop a Pyruvate molecule on the mitochondria to generate ATP.',
  ],
  'animalcell-quest-neurotransmitterblueprints': [
    'Genetic blueprints for nerve signals are stored in the nucleus.',
    'Navigate to the Nucleus and enter the interior.',
    'Collect the RNA molecule labeled for nerve firing.',
  ],
  'animalcell-quest-buildproteinsfornervefire': [
    'Proteins are built at a specific organelle using genetic instructions.',
    'Go to the Ribosome. Drop the nerve-firing RNA on it, then drop ATP to power synthesis.',
    'Collect the protein product that appears after the ribosome finishes.',
  ],
  'animalcell-quest-makenervefire': [
    'The nerve cell fires by releasing proteins at the axon tunnel.',
    'Return to the nerve cell exterior.',
    'Drag the ribosome protein product from your item bank to the axon tunnel.',
  ],
}

export function getNextHint(questId: string, hintsUsed: number): string | null {
  const hints = questHints[questId]
  if (!hints || hintsUsed >= hints.length) return null
  return hints[hintsUsed]
}

export function getCurrentQuestId(currentQuestIndex: number): string | null {
  if (currentQuestIndex >= quests.length) return null
  return quests[currentQuestIndex].id
}

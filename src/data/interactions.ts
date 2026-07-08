import { InteractionData } from '@/types'

export const interactions: InteractionData = {
  noTargetTitle: 'Hint',
  noTargetMessage: 'You need to find the right location to drop each molecule.',
  defaultTitle: 'Try Again',
  defaultMessage: "Those two things can't be used together.",
  moleculeInteractions: [
    {
      moleculeType: 'Glucose',
      defaultTitle: 'HINT',
      defaultMessage: "That larger food molecule hasn't been broken down yet.",
      targetMessages: [
        { targetType: 'Mitochondria', title: 'Close...', message: 'Find a place to break down the food molecule first...' },
        { targetType: 'Ribosome', title: 'HINT', message: 'The ribosome turns genetic material into proteins.' },
      ],
    },
    {
      moleculeType: 'SignalMolecule',
      defaultTitle: 'Try Again',
      defaultMessage: "The signal molecule can't be used with that.",
      targetMessages: [
        {
          targetType: 'GlucoseChannel',
          title: 'Try Again',
          message: 'The glucose channel only accepts food molecules. Use the signal molecule on the signal receptor first.',
        },
        {
          targetType: 'SignalReceptor',
          title: 'Good thinking!',
          message: 'Drop the signal molecule here to open the glucose channel.',
        },
      ],
    },
    {
      moleculeType: 'ATP',
      defaultTitle: 'Try Again',
      defaultMessage: "Energy molecules can't be used there.",
      targetMessages: [
        { targetType: 'Ribosome', title: 'Close!', message: 'Before it can use energy, the ribosome needs genetic material.' },
      ],
    },
    {
      moleculeType: 'Pyruvate',
      defaultTitle: 'Hint',
      defaultMessage: 'Find a place to covert this molecule into energy.',
      targetMessages: [
        { targetType: 'GlycolysisEnzyme', title: 'You already did that', message: 'Now find a place to convert the processed food molecules into energy' },
      ],
    },
    {
      moleculeType: 'RNAInsulin',
      defaultTitle: 'Try Again',
      defaultMessage: "Insulin RNA can't be used with that.",
      targetMessages: [
        { targetType: 'Ribosome', title: 'Close...', message: 'You need genetic material for a protein that will help the nerve fire -- not insulin.' },
      ],
    },
    {
      moleculeType: 'RNANerveFiring',
      defaultTitle: 'Try Again',
      defaultMessage: 'Find the cell structure that can turn this genetic material into a protein.',
      targetMessages: [],
    },
    {
      moleculeType: 'RNAHairPigmentation',
      defaultTitle: 'Try Again',
      defaultMessage: "Hair pigmentation RNA can't be used with that.",
      targetMessages: [
        { targetType: 'Ribosome', title: 'Close...', message: 'You need genetic material for a protein that will help the nerve fire — not hair pigmentation.' },
      ],
    },
    {
      moleculeType: 'RNADigestiveEnzyme',
      defaultTitle: 'Try Again',
      defaultMessage: "Digestive enzyme RNA can't be used with that.",
      targetMessages: [
        { targetType: 'Ribosome', title: 'Close...', message: 'You need genetic material for a protein that will help the nerve fire — not a digestive enzyme.' },
      ],
    },
    {
      moleculeType: 'RibosomeProteinProduct1',
      defaultTitle: 'Try Again',
      defaultMessage: "The ribosome protein product can't be used with that.",
      targetMessages: [],
    },
    {
      moleculeType: 'RibosomeProteinProduct2',
      defaultTitle: "The ribosome protein product can't be used with that",
      defaultMessage: '',
      targetMessages: [],
    },
    {
      moleculeType: 'RibosomeProteinProduct3',
      defaultTitle: "The ribosome protein product can't be used with that",
      defaultMessage: '',
      targetMessages: [],
    },
  ],
}

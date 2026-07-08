import { Suspense } from 'react'
import { useGameStore } from '@/systems/store'
import { molecules } from '@/data/molecules'
import { OrganelleModel } from './OrganelleModel'
import { Hotspot } from './Hotspot'
import { MoleculeModel } from './MoleculeModel'
import { CellEnvironment } from './CellEnvironment'
import { ProceduralNucleus } from './ProceduralNucleus'
import { DropTarget } from './DropTarget'
import { SceneDropHandler } from './SceneDropHandler'
import { ErrorBoundary } from './ErrorBoundary'
import { locations } from '@/data/locations'
import { dropTargets } from '@/data/dropTargets'
import { getNavigationSurface } from '@/data/navigationSurfaces'

type OrganellePlacement = {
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

const exteriorOrganelles: OrganellePlacement[] = [
  {
    modelFile: 'CellOuterWall.glb',
    position: [0, 0, 20],
    rotation: [0, 0, 0],
    scale: 0.015,
    label: 'Cell Membrane',
    description: 'The outer boundary of the cell. It controls what enters and exits, and protects the cell interior.',
  },
  {
    modelFile: 'Sheath.glb',
    position: [0, 5, 35],
    rotation: [0, 0, 0],
    scale: 0.01,
    label: 'Myelin Sheath',
    description: 'Insulates the nerve cell axon for faster signal transmission.',
  },
]

const interiorOrganelles: OrganellePlacement[] = [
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
    rotation: [0.3, 0, 0],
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

const EXTERIOR_LOCATIONS = new Set(['nervecell', 'cellsurface1'])

const locationMolecules: Record<string, Array<{ type: string; position: [number, number, number] }>> = {
  cellsurface1: [
    { type: 'Glucose', position: [2, 0.5, 18] },
    { type: 'SignalMolecule', position: [-2, 0.5, 18.5] },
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

function getVisibleOrganelles(
  isExterior: boolean,
  locationOrganelles: string[] | undefined,
  isHub: boolean
): OrganellePlacement[] {
  const pool = isExterior ? exteriorOrganelles : interiorOrganelles
  if (isExterior || isHub) return pool
  if (!locationOrganelles?.length) return pool.filter((o) => o.modelFile === 'CellInnerWall.glb')
  return pool.filter(
    (o) =>
      locationOrganelles.includes(o.modelFile) ||
      o.modelFile === 'CellInnerWall.glb'
  )
}

export function CellScene() {
  const currentLocation = useGameStore((s) => s.currentLocation)
  const spawnedMolecules = useGameStore((s) => s.spawnedMolecules)
  const locationDef = locations.find((l) => l.id === currentLocation)

  const isExterior = EXTERIOR_LOCATIONS.has(currentLocation)
  const isHub = currentLocation === 'cytosol1' || currentLocation === 'nucleusexterior'
  const activeOrganelles = getVisibleOrganelles(isExterior, locationDef?.organelles, isHub)
  const staticMolecules = locationMolecules[currentLocation] || []
  const dynamicMolecules = spawnedMolecules.filter(
    (m) => m.locationId === currentLocation && !m.collected
  )
  const activeDropTargets = dropTargets.filter((t) => t.locationId === currentLocation)

  return (
    <>
      <CellEnvironment />
      <SceneDropHandler />

      {!isExterior && (
        <ProceduralNucleus position={[0, 2, -10]} insideNucleus={currentLocation === 'nucleus'} />
      )}

      <Suspense fallback={null}>
        {activeOrganelles.map((org) => {
          const nav = getNavigationSurface(currentLocation, org.modelFile)
          return (
            <ErrorBoundary key={org.modelFile + org.position.join(',')} name={org.modelFile}>
              <OrganelleModel
                modelFile={org.modelFile}
                position={org.position}
                rotation={org.rotation}
                scale={org.scale}
                label={org.label}
                description={org.description}
                interactive={!nav}
                navigateTo={nav?.targetLocation}
                navigationPrompt={nav?.prompt}
                bobSpeed={org.bobSpeed || 0}
                bobAmount={org.bobAmount || 0}
                rotateSpeed={org.rotateSpeed || 0}
              />
            </ErrorBoundary>
          )
        })}
      </Suspense>

      {activeDropTargets.map((target) => (
        <DropTarget key={target.id} target={target} />
      ))}

      {locationDef?.hotspots
        .filter((h) => !h.hidden)
        .map((hotspot) => (
          <Hotspot key={hotspot.id} hotspot={hotspot} />
        ))}

      <Suspense fallback={null}>
        {staticMolecules.map((mol, i) => {
          const moleculeDef = molecules.find((m) => m.type === mol.type)
          if (!moleculeDef) return null
          return (
            <ErrorBoundary key={`${currentLocation}-mol-${i}`} name={mol.type}>
              <MoleculeModel
                molecule={moleculeDef}
                position={mol.position}
                collectible
              />
            </ErrorBoundary>
          )
        })}
        {dynamicMolecules.map((mol) => {
          const moleculeDef = molecules.find((m) => m.type === mol.type)
          if (!moleculeDef) return null
          return (
            <ErrorBoundary key={mol.id} name={mol.type}>
              <MoleculeModel
                molecule={moleculeDef}
                position={mol.position}
                collectible
                spawnId={mol.id}
              />
            </ErrorBoundary>
          )
        })}
      </Suspense>
    </>
  )
}

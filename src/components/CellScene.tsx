import { Suspense } from 'react'
import { useGameStore } from '@/systems/store'
import { molecules } from '@/data/molecules'
import { exteriorOrganelles, interiorOrganelles } from '@/data/organelles'
import { locationMoleculeSpawns } from '@/data/locationSpawns'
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
import { OrganellePlacement } from '@/types'

const EXTERIOR_LOCATIONS = new Set(['nervecell', 'cellsurface1'])

function getVisibleOrganelles(
  isExterior: boolean,
  locationOrganelles: string[] | undefined,
  isHub: boolean
): OrganellePlacement[] {
  const pool = isExterior ? exteriorOrganelles : interiorOrganelles
  if (isHub) return pool
  if (locationOrganelles?.length) {
    return pool.filter((o) => locationOrganelles.includes(o.modelFile))
  }
  if (isExterior) return pool
  return pool.filter((o) => o.modelFile === 'CellInnerWall.glb')
}

export function CellScene() {
  const currentLocation = useGameStore((s) => s.currentLocation)
  const spawnedMolecules = useGameStore((s) => s.spawnedMolecules)
  const locationDef = locations.find((l) => l.id === currentLocation)

  const isExterior = EXTERIOR_LOCATIONS.has(currentLocation)
  const isHub = currentLocation === 'cytosol1' || currentLocation === 'nucleusexterior'
  const activeOrganelles = getVisibleOrganelles(isExterior, locationDef?.organelles, isHub)
  const staticMolecules = locationMoleculeSpawns[currentLocation] || []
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
                navigationHitRadius={nav?.hitRadius}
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
                scale={mol.scale ?? moleculeDef.scale}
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
                scale={moleculeDef.scale}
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

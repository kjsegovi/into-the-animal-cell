import { useGameStore } from '@/systems/store'
import { locations } from '@/data/locations'
import './ui.css'

/**
 * Location Label — shows the current location name and description
 */
export function LocationLabel() {
  const currentLocation = useGameStore((s) => s.currentLocation)
  const locationDef = locations.find((l) => l.id === currentLocation)

  if (!locationDef) return null

  return (
    <div className="location-label">
      <h2 className="location-name">{locationDef.label}</h2>
      <p className="location-description">{locationDef.description}</p>
    </div>
  )
}

import { useGameStore } from '@/systems/store'
import './ui.css'

/**
 * Health Bar — ported from Unity's UIHealthBar
 * Shows cell energy level
 */
export function HealthBar() {
  const health = useGameStore((s) => s.health)

  const getHealthColor = (h: number) => {
    if (h > 0.6) return '#2ecc71'
    if (h > 0.3) return '#f39c12'
    return '#e74c3c'
  }

  return (
    <div className="health-bar-container">
      <div className="health-bar-label">Cell Energy</div>
      <div className="health-bar">
        <div
          className="health-bar-fill"
          style={{
            width: `${health * 100}%`,
            backgroundColor: getHealthColor(health),
          }}
        />
      </div>
      <div className="health-bar-value">{Math.round(health * 100)}%</div>
    </div>
  )
}

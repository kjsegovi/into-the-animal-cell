import { useGameStore } from '@/systems/store'
import './ui.css'

export function AlertOverlay() {
  const alertMessage = useGameStore((s) => s.alertMessage)
  const setAlertMessage = useGameStore((s) => s.setAlertMessage)

  if (!alertMessage) return null

  const typeClass =
    alertMessage.type === 'success'
      ? 'alert-success'
      : alertMessage.type === 'error'
        ? 'alert-error'
        : 'alert-hint'

  return (
    <div className="alert-overlay" onClick={() => setAlertMessage(null)}>
      <div className={`alert-box ${typeClass}`} onClick={(e) => e.stopPropagation()}>
        <div className="alert-title">{alertMessage.title}</div>
        <div className="alert-message">{alertMessage.message}</div>
        <button className="alert-dismiss" onClick={() => setAlertMessage(null)}>
          Got it
        </button>
      </div>
    </div>
  )
}

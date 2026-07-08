import { useGameStore } from '@/systems/store'
import { quests } from '@/data/quests'
import { getNextHint } from '@/data/questHints'
import './ui.css'

export function QuestBox() {
  const questState = useGameStore((s) => s.questState)
  const currentLocation = useGameStore((s) => s.currentLocation)
  const showQuestBox = useGameStore((s) => s.showQuestBox)
  const setShowQuestBox = useGameStore((s) => s.setShowQuestBox)
  const hintsUsed = useGameStore((s) => s.hintsUsed)
  const useHint = useGameStore((s) => s.useHint)
  const setAlertMessage = useGameStore((s) => s.setAlertMessage)

  const currentQuest = quests[questState.currentQuestIndex]
  const isComplete = questState.currentQuestIndex >= quests.length

  const handleHint = () => {
    if (!currentQuest) return
    const used = hintsUsed[currentQuest.id] ?? 0
    const hint = getNextHint(currentQuest.id, used)
    if (hint) {
      useHint()
      setAlertMessage({ title: 'Hint', message: hint, type: 'hint' })
    } else {
      setAlertMessage({
        title: 'No More Hints',
        message: 'You have used all available hints for this quest.',
        type: 'hint',
      })
    }
  }

  const isExterior = currentLocation === 'nervecell' || currentLocation === 'cellsurface1'

  if (!showQuestBox) {
    return (
      <button className={`quest-toggle${isExterior ? ' quest-toggle--exterior' : ''}`} onClick={() => setShowQuestBox(true)}>
        <span className="quest-toggle-icon">?</span>
      </button>
    )
  }

  return (
    <div className={`quest-box${isExterior ? ' quest-box--exterior' : ''}`}>
      <div className="quest-box-header">
        <span className="quest-box-title">
          {isComplete ? 'All Quests Complete!' : `Quest ${questState.currentQuestIndex + 1} of ${quests.length}`}
        </span>
        <button className="quest-box-close" onClick={() => setShowQuestBox(false)}>
          &times;
        </button>
      </div>

      {currentQuest && (
        <div className="quest-box-content">
          <h3>{currentQuest.title}</h3>
          <p>{currentQuest.description}</p>

          <div className="quest-progress">
            <div
              className="quest-progress-fill"
              style={{
                width: `${(questState.questProgress[currentQuest.id] || 0) * 100}%`,
              }}
            />
          </div>

          <button className="quest-hint-btn" onClick={handleHint}>
            Need a hint?
          </button>
        </div>
      )}

      {isComplete && (
        <div className="quest-box-content">
          <h3>Congratulations!</h3>
          <p>You&apos;ve completed all quests and helped the nerve cell fire!</p>
        </div>
      )}

      {questState.completedQuests.length > 0 && (
        <div className="quest-completed-list">
          <span className="quest-completed-label">Completed:</span>
          {questState.completedQuests.map((id) => {
            const q = quests.find((qu) => qu.id === id)
            return q ? (
              <span key={id} className="quest-completed-item">
                ✓ {q.title}
              </span>
            ) : null
          })}
        </div>
      )}
    </div>
  )
}

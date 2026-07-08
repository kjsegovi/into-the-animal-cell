import { useState } from 'react'
import { useGameStore } from '@/systems/store'
import { locations } from '@/data/locations'
import { quests } from '@/data/quests'
import { achievements as achievementDefs } from '@/data/achievements'
import {
  organelleQuizEntries,
  getRandomizedOptions,
} from '@/data/organelleQuiz'
import './ui.css'

export function MissionControl() {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'map' | 'quests' | 'achievements'>('map')
  const visitedLocations = useGameStore((s) => s.visitedLocations)
  const navigateTo = useGameStore((s) => s.navigateTo)
  const questState = useGameStore((s) => s.questState)
  const playerAchievements = useGameStore((s) => s.achievements)
  const cellMapProgress = useGameStore((s) => s.cellMapProgress)
  const setCellMapSlot = useGameStore((s) => s.setCellMapSlot)
  const addCellMapMistake = useGameStore((s) => s.addCellMapMistake)
  const unlockAchievement = useGameStore((s) => s.unlockAchievement)
  const resetGame = useGameStore((s) => s.resetGame)
  const [journal, setJournal] = useState('Drag organelles onto the cell diagram and answer the questions.')
  const [draggingOrganelle, setDraggingOrganelle] = useState<string | null>(null)
  const [activeQuiz, setActiveQuiz] = useState<string | null>(null)
  const [quizAnswers, setQuizAnswers] = useState({ title: '', func1: '', func2: '' })

  const placedCount = Object.values(cellMapProgress).filter((p) => p.placed && p.titleCorrect && p.func1Correct && p.func2Correct).length
  const totalOrganelles = organelleQuizEntries.length

  const logJournal = (msg: string) => setJournal(msg)

  const checkMapComplete = () => {
    const complete = organelleQuizEntries.every((o) => {
      const p = cellMapProgress[o.id]
      return p?.placed && p?.titleCorrect && p?.func1Correct && p?.func2Correct
    })
    if (complete) {
      unlockAchievement('animalcell-ach-fillcellmap')
      const mistakes = useGameStore.getState().cellMapMistakes
      if (mistakes <= 5) {
        unlockAchievement('animalcell-ach-answertenquestions')
      }
      logJournal('Cell map complete! You identified all organelles correctly.')
    }
  }

  const handleSlotDrop = (slotId: string) => {
    if (!draggingOrganelle) return
    const organelle = organelleQuizEntries.find((o) => o.id === draggingOrganelle)
    if (!organelle) return

    if (organelle.slotId !== slotId) {
      addCellMapMistake()
      logJournal('That organelle does not belong in that position. Try again.')
      setDraggingOrganelle(null)
      return
    }

    setCellMapSlot(organelle.id, { placed: true })
    setActiveQuiz(organelle.id)
    setQuizAnswers({ title: '', func1: '', func2: '' })
    setDraggingOrganelle(null)
    logJournal(`Identify the ${organelle.title}: select its name and two functions.`)
  }

  const submitQuiz = () => {
    if (!activeQuiz) return
    const organelle = organelleQuizEntries.find((o) => o.id === activeQuiz)
    if (!organelle) return

    const titleOk = quizAnswers.title === organelle.title
    const func1Ok = quizAnswers.func1 === organelle.func1
    const func2Ok = quizAnswers.func2 === organelle.func2

    if (!titleOk || !func1Ok || !func2Ok) {
      addCellMapMistake()
      logJournal('One or more answers were incorrect. Review and try again.')
      if (titleOk) setCellMapSlot(organelle.id, { titleCorrect: true })
      if (func1Ok) setCellMapSlot(organelle.id, { func1Correct: true })
      if (func2Ok) setCellMapSlot(organelle.id, { func2Correct: true })
      return
    }

    setCellMapSlot(organelle.id, { placed: true, titleCorrect: true, func1Correct: true, func2Correct: true })
    setActiveQuiz(null)
    logJournal(`Correct! ${organelle.title} has been placed on the cell map.`)
    checkMapComplete()
  }

  if (!isOpen) {
    return (
      <button className="mission-control-btn" onClick={() => setIsOpen(true)}>
        <span>Mission Control</span>
      </button>
    )
  }

  const activeOrganelle = activeQuiz ? organelleQuizEntries.find((o) => o.id === activeQuiz) : null

  return (
    <div className="mission-control-overlay" onClick={() => setIsOpen(false)}>
      <div className="mission-control mission-control-wide" onClick={(e) => e.stopPropagation()}>
        <div className="mc-header">
          <h2>Mission Control</h2>
          <button className="mc-close" onClick={() => setIsOpen(false)}>&times;</button>
        </div>

        <div className="mc-tabs">
          <button className={`mc-tab ${activeTab === 'map' ? 'active' : ''}`} onClick={() => setActiveTab('map')}>
            Cell Map
          </button>
          <button className={`mc-tab ${activeTab === 'quests' ? 'active' : ''}`} onClick={() => setActiveTab('quests')}>
            Quests
          </button>
          <button className={`mc-tab ${activeTab === 'achievements' ? 'active' : ''}`} onClick={() => setActiveTab('achievements')}>
            Achievements
          </button>
        </div>

        <div className="mc-content">
          {activeTab === 'map' && (
            <div className="mc-map">
              <p className="mc-subtitle">
                Cell map: {placedCount} of {totalOrganelles} organelles identified
              </p>

              <div className="cell-map-layout">
                <div className="cell-map-diagram">
                  {organelleQuizEntries.map((o) => {
                    const progress = cellMapProgress[o.id]
                    const complete = progress?.titleCorrect && progress?.func1Correct && progress?.func2Correct
                    return (
                      <div
                        key={o.slotId}
                        className={`cell-map-slot ${complete ? 'complete' : ''}`}
                        style={{ left: `${o.slotX}%`, top: `${o.slotY}%` }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleSlotDrop(o.slotId)}
                      >
                        {complete ? o.title : o.slotId}
                      </div>
                    )
                  })}
                  <div className="cell-map-outline" />
                </div>

                <div className="cell-map-sidebar">
                  <div className="cell-map-palette">
                    <div className="cell-map-palette-title">Organelles</div>
                    {organelleQuizEntries.map((o) => {
                      const complete = cellMapProgress[o.id]?.titleCorrect && cellMapProgress[o.id]?.func1Correct && cellMapProgress[o.id]?.func2Correct
                      if (complete) return null
                      return (
                        <div
                          key={o.id}
                          className={`cell-map-chip ${draggingOrganelle === o.id ? 'dragging' : ''}`}
                          draggable
                          onDragStart={() => setDraggingOrganelle(o.id)}
                          onDragEnd={() => setDraggingOrganelle(null)}
                        >
                          {o.title}
                        </div>
                      )
                    })}
                  </div>

                  <div className="cell-map-journal">
                    <div className="cell-map-journal-title">Journal</div>
                    <p>{journal}</p>
                  </div>
                </div>
              </div>

              {activeOrganelle && (
                <div className="cell-map-quiz">
                  <h4>Identify: {activeOrganelle.title}</h4>
                  <label>
                    Name
                    <select value={quizAnswers.title} onChange={(e) => setQuizAnswers({ ...quizAnswers, title: e.target.value })}>
                      <option value="">Select...</option>
                      {getRandomizedOptions(activeOrganelle.title).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Function 1
                    <select value={quizAnswers.func1} onChange={(e) => setQuizAnswers({ ...quizAnswers, func1: e.target.value })}>
                      <option value="">Select...</option>
                      {getRandomizedOptions(activeOrganelle.func1).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Function 2
                    <select value={quizAnswers.func2} onChange={(e) => setQuizAnswers({ ...quizAnswers, func2: e.target.value })}>
                      <option value="">Select...</option>
                      {getRandomizedOptions(activeOrganelle.func2).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>
                  <button className="cell-map-quiz-submit" onClick={submitQuiz}>Submit Answers</button>
                  <button className="cell-map-quiz-cancel" onClick={() => setActiveQuiz(null)}>Cancel</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'quests' && (
            <div className="mc-quests">
              {quests.map((quest, i) => {
                const completed = questState.completedQuests.includes(quest.id)
                const isCurrent = i === questState.currentQuestIndex
                return (
                  <div key={quest.id} className={`mc-quest ${completed ? 'completed' : isCurrent ? 'current' : 'locked'}`}>
                    <span className="mc-quest-status">
                      {completed ? '✓' : isCurrent ? '▶' : '○'}
                    </span>
                    <div>
                      <div className="mc-quest-title">{quest.title}</div>
                      {(completed || isCurrent) && (
                        <div className="mc-quest-desc">{quest.description}</div>
                      )}
                    </div>
                  </div>
                )
              })}
              <div className="mc-reset-section">
                <button
                  type="button"
                  className="mc-reset-btn"
                  onClick={() => {
                    if (window.confirm('Reset all quest progress, inventory, and achievements?')) {
                      resetGame()
                      setIsOpen(false)
                    }
                  }}
                >
                  Reset Game
                </button>
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="mc-achievements">
              {achievementDefs.map((ach) => {
                const unlocked = playerAchievements.includes(ach.id)
                return (
                  <div key={ach.id} className={`mc-achievement ${unlocked ? 'unlocked' : ''}`}>
                    <span className="mc-ach-icon">{unlocked ? '★' : '☆'}</span>
                    <span>{ach.title}</span>
                  </div>
                )
              })}
            </div>
          )}

          {activeTab === 'map' && (
            <div className="mc-travel-section">
              <p className="mc-subtitle">Fast travel to visited locations</p>
              <div className="mc-location-grid">
                {locations.map((loc) => {
                  const visited = visitedLocations.includes(loc.id)
                  return (
                    <button
                      key={loc.id}
                      className={`mc-location-card ${visited ? 'visited' : 'locked'}`}
                      onClick={() => {
                        if (visited) {
                          navigateTo(loc.id)
                          setIsOpen(false)
                        }
                      }}
                    >
                      <span className="mc-loc-icon">{visited ? '✓' : '?'}</span>
                      <span className="mc-loc-name">{visited ? loc.label : '???'}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

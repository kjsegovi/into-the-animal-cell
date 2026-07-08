import { useEffect } from 'react'
import { useGameStore } from '@/systems/store'
import { getNextHint, getCurrentQuestId } from '@/data/questHints'

const IDLE_HINT_MS = 2 * 60 * 1000
const IDLE_HINT2_MS = 4 * 60 * 1000

export function useHintTimer() {
  const questState = useGameStore((s) => s.questState)
  const lastActionAt = useGameStore((s) => s.lastActionAt)
  const hintsUsed = useGameStore((s) => s.hintsUsed)
  const setAlertMessage = useGameStore((s) => s.setAlertMessage)
  const useHint = useGameStore((s) => s.useHint)

  useEffect(() => {
    const questId = getCurrentQuestId(questState.currentQuestIndex)
    if (!questId) return

    const interval = setInterval(() => {
      const idle = Date.now() - useGameStore.getState().lastActionAt
      const used = useGameStore.getState().hintsUsed[questId] ?? 0

      if (idle >= IDLE_HINT2_MS && used < 2) {
        const hint = getNextHint(questId, used)
        if (hint) {
          useHint()
          setAlertMessage({ title: 'Hint', message: hint, type: 'hint' })
        }
      } else if (idle >= IDLE_HINT_MS && used < 1) {
        const hint = getNextHint(questId, 0)
        if (hint) {
          useHint()
          setAlertMessage({ title: 'Hint', message: hint, type: 'hint' })
        }
      }
    }, 15000)

    return () => clearInterval(interval)
  }, [questState.currentQuestIndex, lastActionAt, hintsUsed, setAlertMessage, useHint])
}

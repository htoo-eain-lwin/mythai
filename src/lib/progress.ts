import { useState } from 'react'

/** How well each Thai word is known. The step is how many times in a row it came back and was still known. */
type Progress = Record<string, { step: number; due: number }>

const storageKey = 'mythai-progress'
/** Days until a word comes back, by step. */
const waits = [0, 1, 3, 7, 14, 30]

const today = () => {
  const now = new Date()
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000)
}

const readSaved = (): Progress => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return saved && typeof saved === 'object' ? (saved as Progress) : {}
  } catch {
    return {}
  }
}

export const useProgress = () => {
  const [progress, setProgress] = useState(readSaved)

  const answer = (word: string, known: boolean) => {
    const before = progress[word]
    // Going over a word again before it is due is fine, but does not count as remembering it for longer.
    const step = !known ? 0 : before && before.step > 0 && before.due > today() ? before.step : Math.min((before?.step ?? 0) + 1, waits.length - 1)
    const next = { ...progress, [word]: { step, due: today() + waits[step] } }
    setProgress(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Private browsing can block storage; progress then lasts until the page closes.
    }
  }

  return {
    answer,
    isKnown: (word: string) => (progress[word]?.step ?? 0) > 0,
    isDue: (word: string) => word in progress && progress[word].due <= today(),
  }
}

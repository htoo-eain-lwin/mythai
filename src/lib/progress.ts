import { useEffect, useState } from 'react'
import { allCards } from '../data/lessons'

/** Which Thai words have been learned: the day each one is due again, and how many times it has come back. */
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

/** Adds what another tab has saved since. A word that was learned again comes back later, so the later date is the newer one. */
const withSaved = (progress: Progress): Progress => {
  const newer = Object.entries(readSaved()).filter(([word, { due }]) => !(progress[word]?.due >= due))
  return newer.length > 0 ? { ...progress, ...Object.fromEntries(newer) } : progress
}

export const useProgress = () => {
  const [progress, setProgress] = useState(readSaved)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress))
    } catch {
      // Private browsing can block storage; progress then lasts until the page closes.
    }
  }, [progress])

  const learn = (word: string) =>
    setProgress((own) => {
      const all = withSaved(own)
      const before = all[word]
      // Going over a word again before it is due is fine, but does not count as remembering it for longer.
      const step = before && before.step > 0 && before.due > today() ? before.step : Math.min((before?.step ?? 0) + 1, waits.length - 1)
      return { ...all, [word]: { step, due: today() + waits[step] } }
    })

  // A learned word that has left the site stays saved, but cannot be reviewed.
  const due = allCards.filter(({ thai }) => progress[thai]?.due <= today())
  const isLearned = (word: string) => word in progress
  return { learn, isLearned, due }
}

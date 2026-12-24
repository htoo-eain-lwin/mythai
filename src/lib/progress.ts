import { useEffect, useState } from 'react'
import { days, loadLesson, topicsOf } from '../data/lessons'

/** Which Thai words have been learned. The step is how many times a word has come back since. The day is the word's lesson, or empty if no lesson has it. */
type Progress = Record<string, { step: number; due: number; day?: string }>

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

/** Where each word can be found: its card, and the lesson it belongs to. */
const findCards = async (wanted: string[]) => {
  const lessons = await Promise.all(wanted.map(loadLesson))
  return new Map(lessons.flatMap((lesson) => topicsOf(lesson).flatMap(({ cards }) => cards.map((card) => [card.thai, { card, day: lesson.id }] as const))))
}

export const useProgress = () => {
  const [progress, setProgress] = useState(readSaved)
  const [found, setFound] = useState<Awaited<ReturnType<typeof findCards>>>(new Map())

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress))
    } catch {
      // Private browsing can block storage; progress then lasts until the page closes.
    }
  }, [progress])

  const dueWords = Object.keys(progress).filter((word) => progress[word].due <= today())
  // Only the lessons with a word to review are downloaded. Words saved before their lesson was noted are looked up in all of them, once.
  const isUnplaced = dueWords.some((word) => progress[word].day === undefined)
  const wanted = (isUnplaced ? days : days.filter((day) => dueWords.some((word) => progress[word].day === day))).join()

  useEffect(() => {
    if (!wanted) return
    let isCurrent = true
    findCards(wanted.split(',')).then(
      (cards) => {
        if (!isCurrent) return
        setFound(cards)
        if (isUnplaced) {
          setProgress((before) => Object.fromEntries(Object.entries(before).map(([word, entry]) => [word, { ...entry, day: entry.day ?? cards.get(word)?.day ?? '' }])))
        }
      },
      () => {
        // Offline: the review shows up on the next visit.
      },
    )
    return () => {
      isCurrent = false
    }
  }, [wanted, isUnplaced])

  /** The day is the lesson the word was learned in. Leave it out in a review, where the word already has one. */
  const learn = (word: string, day?: string) =>
    setProgress((all) => {
      const before = all[word]
      // Going over a word again before it is due is fine, but does not count as remembering it for longer.
      const step = before && before.step > 0 && before.due > today() ? before.step : Math.min((before?.step ?? 0) + 1, waits.length - 1)
      return { ...all, [word]: { step, due: today() + waits[step], day: day ?? before?.day } }
    })

  return { learn, due: dueWords.flatMap((word) => found.get(word)?.card ?? []) }
}

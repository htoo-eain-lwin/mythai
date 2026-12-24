import { useEffect, useState } from 'react'
import { LessonGone, days, listVersion, loadLesson, topicsOf, type Card, type Lesson } from '../data/lessons'

type Entry = {
  /** How many times the word has come back since it was learned. */
  step: number
  due: number
  /** The lesson the word is in. */
  day?: string
  /** No lesson had the word when the list of lessons had this version. */
  missing?: number
}
/** Which Thai words have been learned. */
type Progress = Record<string, Entry>

const storageKey = 'mythai-progress'
/** Days until a word comes back, by step. */
const waits = [0, 1, 3, 7, 14, 30]
/** Milliseconds until lessons that did not arrive are asked for again. */
const retryAfter = 20_000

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

/** The words of the lessons that have arrived, by lesson. A word that is hidden for now has no card. */
type Arrived = Map<string, Map<string, Card | null>>

const wordsOf = (lesson: Lesson) =>
  new Map<string, Card | null>([...lesson.hidden.map((word) => [word, null] as const), ...topicsOf(lesson).flatMap(({ cards }) => cards.map((card) => [card.thai, card] as const))])

const isPlaced = ({ day }: Entry) => day !== undefined && days.includes(day)

/** Notes which lesson each word is in, as far as the lessons that arrived can tell. */
const place = (progress: Progress, arrived: Arrived): Progress => {
  const homes = new Map<string, string>()
  for (const [day, words] of arrived) {
    for (const [word, card] of words) if (card || !homes.has(word)) homes.set(word, day)
  }
  const isComplete = arrived.size === days.length

  const placeOne = (word: string, entry: Entry): Entry => {
    const { step, due, day, missing } = entry
    if (day !== undefined && arrived.get(day)?.get(word)) return entry
    const home = homes.get(word)
    if (home) return home === day ? entry : { step, due, day: home }
    if (isPlaced(entry) && !arrived.has(day!)) return entry
    if (isComplete) return missing === listVersion ? entry : { step, due, missing: listVersion }
    // Its lesson no longer has it, so it is looked for in all of them next.
    return day === undefined ? entry : { step, due }
  }

  const placed = Object.entries(progress).map(([word, entry]) => [word, placeOne(word, entry)] as const)
  return placed.some(([word, entry]) => entry !== progress[word]) ? Object.fromEntries(placed) : progress
}

export const useProgress = () => {
  const [progress, setProgress] = useState(readSaved)
  const [arrived, setArrived] = useState<Arrived>(new Map())
  const [isOutdated, setIsOutdated] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress))
    } catch {
      // Private browsing can block storage; progress then lasts until the page closes.
    }
  }, [progress])

  const dueWords = Object.keys(progress).filter((word) => progress[word].due <= today())
  // Only the lessons with a word to review are downloaded, or all of them to find a word whose lesson is not known.
  const isSearching = dueWords.some((word) => !isPlaced(progress[word]) && progress[word].missing !== listVersion)
  const wanted = (isSearching ? days : days.filter((day) => dueWords.some((word) => progress[word].day === day))).join()

  useEffect(() => {
    if (!wanted) return
    let isCurrent = true
    let timer: number | undefined
    const retry = () => setAttempt((count) => count + 1)

    const look = async () => {
      const asked = wanted.split(',')
      const results = await Promise.allSettled(asked.map(loadLesson))
      if (!isCurrent) return
      const words: Arrived = new Map(results.flatMap((result) => (result.status === 'fulfilled' ? [[result.value.id, wordsOf(result.value)] as const] : [])))
      const failures = results.flatMap((result) => (result.status === 'rejected' ? [result.reason as unknown] : []))
      // Whatever did arrive can be reviewed already.
      setArrived(words)
      setProgress((before) => place(withSaved(before), words))
      setIsOutdated(failures.some((reason) => reason instanceof LessonGone))
      if (failures.some((reason) => !(reason instanceof LessonGone))) {
        timer = window.setTimeout(retry, retryAfter)
        window.addEventListener('online', retry)
      }
    }
    void look()

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
      window.removeEventListener('online', retry)
    }
  }, [wanted, attempt])

  /** The day is the lesson the word was learned in. Leave it out in a review, where the word already has one. */
  const learn = (word: string, day?: string) =>
    setProgress((own) => {
      const all = withSaved(own)
      const before = all[word]
      // Going over a word again before it is due is fine, but does not count as remembering it for longer.
      const step = before && before.step > 0 && before.due > today() ? before.step : Math.min((before?.step ?? 0) + 1, waits.length - 1)
      return { ...all, [word]: { step, due: today() + waits[step], day: day ?? before?.day } }
    })

  const due = dueWords.flatMap((word) => arrived.get(progress[word].day ?? '')?.get(word) ?? [])
  const isLearned = (word: string) => word in progress
  return { learn, isLearned, due, isOutdated }
}

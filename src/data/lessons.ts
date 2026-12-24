import type { Language } from '../lib/language'

type Both = Record<Language, string>
export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'

export type LessonWord = Both & {
  thai: string
  /** Syllables with a space between them. The mark on each one shows its tone, and none means mid. */
  reading: string
  note?: Both
  audio?: string
  /** False when the word or its meaning still has to be checked. It then stays off the site. */
  sure: boolean
}

export type Lesson = {
  id: string
  date: string
  title: Both
  summary: Both
  groups: { title: Both; words: LessonWord[] }[]
  /** Words that are in the lesson, but stay off the site until somebody confirms them. */
  hidden: string[]
  clock?: {
    title: Both
    note: Both
    parts: { name: Both; rows: { time: string; thai: string; reading: string; audio?: string }[] }[]
    tips: (Both & { thai: string; audio?: string })[]
  }
}

type LessonFile = Omit<Lesson, 'id' | 'hidden'>

/** The address of each recording's file, which is named by its date. A file is only downloaded when its lesson is needed. */
const folder = './lessons/'
const files = import.meta.glob<string>('./lessons/*.json', { eager: true, query: '?url&no-inline', import: 'default' })

/** The lesson's file is not on the site any more: this page is older than the site. */
export class LessonGone extends Error {}

// Fetched instead of imported, because browsers may remember a failed import until the page is reloaded.
const download = async (path: string): Promise<LessonFile> => {
  const response = await fetch(files[path])
  if (response.status === 404) throw new LessonGone(path)
  if (!response.ok) throw new Error(`${response.status} for ${path}`)
  try {
    return (await response.json()) as LessonFile
  } catch (error) {
    // Some hosts answer with a web page when a file is missing.
    throw error instanceof SyntaxError ? new LessonGone(path) : error
  }
}

const join = (a: Both, b: Both): Both => ({ en: `${a.en} · ${b.en}`, my: `${a.my} · ${b.my}` })

/** A class can be split over several recordings. Everything from one day is one lesson. */
const combine = (a: Lesson, b: Lesson): Lesson => ({
  ...a,
  title: join(a.title, b.title),
  summary: join(a.summary, b.summary),
  groups: [...a.groups, ...b.groups],
  hidden: [...a.hidden, ...b.hidden],
  clock: a.clock && b.clock ? { ...a.clock, parts: [...a.clock.parts, ...b.clock.parts], tips: [...a.clock.tips, ...b.clock.tips] } : (a.clock ?? b.clock),
})

const withoutUnconfirmed = (file: LessonFile, id: string): Lesson => ({
  ...file,
  id,
  groups: file.groups.map((group) => ({ ...group, words: group.words.filter(({ sure }) => sure) })).filter(({ words }) => words.length > 0),
  hidden: file.groups.flatMap(({ words }) => words.filter(({ sure }) => !sure).map(({ thai }) => thai)),
})

const recordings = new Map<string, string[]>()
for (const path of Object.keys(files).sort()) {
  const day = path.slice(folder.length, folder.length + 'YYYY-MM-DD'.length)
  recordings.set(day, [...(recordings.get(day) ?? []), path])
}

/** The date of every lesson, newest first. A lesson's date is its id. */
export const days = [...recordings.keys()].sort().reverse()

/** A number that changes when a recording is added, removed or renamed. */
export const listVersion = [...Object.keys(files).sort().join()].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) >>> 0, 0)

/** The lesson a link asks for, or the newest. Links made before lessons were combined end in the recording's number: 2026-12-12_141. */
export const dayOf = (id: string | null) => days.find((day) => day === id?.slice(0, day.length)) ?? days[0]

const loaded = new Map<string, Lesson>()
const loading = new Map<string, Promise<Lesson>>()

const fetchLesson = async (day: string): Promise<Lesson> => {
  const parts = await Promise.all((recordings.get(day) ?? []).map(download))
  const lesson = parts.map((part) => withoutUnconfirmed(part, day)).reduce(combine)
  loaded.set(day, lesson)
  return lesson
}

export const loadLesson = (day: string): Promise<Lesson> => {
  const started = loading.get(day)
  if (started) return started
  const lesson = fetchLesson(day)
  loading.set(day, lesson)
  lesson.catch(() => loading.delete(day))
  return lesson
}

/** The lesson if it is already here, so that going back to it does not flicker. */
export const loadedLesson = (day: string) => loaded.get(day)

const marks: Record<string, Tone> = { '\u0300': 'low', '\u0302': 'falling', '\u0301': 'high', '\u030c': 'rising' }

export const toneOf = (syllable: string): Tone => {
  const mark = [...syllable.normalize('NFD')].find((character) => character in marks)
  return mark ? marks[mark] : 'mid'
}

export type Card = {
  thai: string
  reading?: string
  meaning: Both
  note?: Both
  audio?: string
}

export type Topic = { id: string; title: Both; cards: Card[]; isClock: boolean }

/** A lesson in rounds small enough to learn in one go. */
export const topicsOf = ({ groups, clock }: Lesson): Topic[] => [
  ...groups.map(({ title, words }, index) => ({
    id: `${index + 1}`,
    title,
    isClock: false,
    cards: words.map(({ thai, reading, note, audio, en, my }) => ({ thai, reading, note, audio, meaning: { en, my } })),
  })),
  ...(clock?.parts ?? []).map(({ name, rows }, index) => ({
    id: `clock-${index + 1}`,
    title: name,
    isClock: true,
    cards: rows.map(({ time, thai, reading, audio }) => ({ thai, reading, audio, meaning: { en: time, my: time } })),
  })),
  ...(clock?.tips.length
    ? [
        {
          id: 'clock-minutes',
          title: { en: 'Minutes and half past', my: 'မိနစ် နဲ့ နာရီခွဲ' },
          isClock: true,
          cards: clock.tips.map(({ thai, audio, en, my }) => ({ thai, audio, meaning: { en, my } })),
        },
      ]
    : []),
]

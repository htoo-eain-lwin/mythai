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
  clock?: {
    title: Both
    note: Both
    parts: { name: Both; rows: { time: string; thai: string; reading: string; audio?: string }[] }[]
    tips: (Both & { thai: string; audio?: string })[]
  }
}

const files = import.meta.glob<Omit<Lesson, 'id'>>('./lessons/*.json', { eager: true, import: 'default' })

const join = (a: Both, b: Both): Both => ({ en: `${a.en} · ${b.en}`, my: `${a.my} · ${b.my}` })

/** A class can be split over several recordings. Everything from one day is one lesson. */
const combine = (a: Lesson, b: Omit<Lesson, 'id'>): Lesson => ({
  ...a,
  title: join(a.title, b.title),
  summary: join(a.summary, b.summary),
  groups: [...a.groups, ...b.groups],
  clock: a.clock && b.clock ? { ...a.clock, parts: [...a.clock.parts, ...b.clock.parts], tips: [...a.clock.tips, ...b.clock.tips] } : (a.clock ?? b.clock),
})

/** Words that nobody has confirmed stay off the site. */
const confirmed = (groups: Lesson['groups']) =>
  groups.map((group) => ({ ...group, words: group.words.filter(({ sure }) => sure) })).filter(({ words }) => words.length > 0)

const byDate = new Map<string, Lesson>()
for (const path of Object.keys(files).sort()) {
  const lesson = { ...files[path], groups: confirmed(files[path].groups) }
  const earlier = byDate.get(lesson.date)
  byDate.set(lesson.date, earlier ? combine(earlier, lesson) : { ...lesson, id: lesson.date })
}

/** Newest first. */
export const lessons: Lesson[] = [...byDate.values()].sort((a, b) => b.id.localeCompare(a.id))

/** Links made before lessons were combined end in the recording's number: 2026-12-12_141. */
export const lessonIndex = (id: string | null) => lessons.findIndex((lesson) => lesson.id === id?.slice(0, 10))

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

import type { Language } from '../lib/language'

type Both = Record<Language, string>
export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'

export type LessonWord = Both & {
  thai: string
  /** Syllables with a space between them. The mark on each one shows its tone, and none means mid. */
  reading: string
  note?: Both
  audio?: string
  /** False when the word or its meaning still has to be checked. */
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

/** Newest first. */
export const lessons: Lesson[] = Object.entries(files)
  .map(([path, lesson]) => ({ ...lesson, id: path.slice('./lessons/'.length, -'.json'.length) }))
  .sort((a, b) => b.id.localeCompare(a.id))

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
  sure: boolean
}

export type Topic = { id: string; title: Both; cards: Card[]; isClock: boolean }

/** A lesson in rounds small enough to learn in one go. */
export const topicsOf = ({ groups, clock }: Lesson): Topic[] => [
  ...groups.map(({ title, words }, index) => ({
    id: `${index + 1}`,
    title,
    isClock: false,
    cards: words.map(({ thai, reading, note, audio, sure, en, my }) => ({ thai, reading, note, audio, sure, meaning: { en, my } })),
  })),
  ...(clock?.parts ?? []).map(({ name, rows }, index) => ({
    id: `clock-${index + 1}`,
    title: name,
    isClock: true,
    cards: rows.map(({ time, thai, reading, audio }) => ({ thai, reading, audio, sure: true, meaning: { en: time, my: time } })),
  })),
  ...(clock?.tips.length
    ? [
        {
          id: 'clock-minutes',
          title: { en: 'Minutes and half past', my: 'မိနစ် နဲ့ နာရီခွဲ' },
          isClock: true,
          cards: clock.tips.map(({ thai, audio, en, my }) => ({ thai, audio, sure: true, meaning: { en, my } })),
        },
      ]
    : []),
]

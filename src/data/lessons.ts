import type { Language } from '../lib/language'

type Both = Record<Language, string>
export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'

export type LessonWord = Both & {
  thai: string
  /** Syllables with a space between them. The mark on each one shows its tone, and none means mid. */
  reading: string
  note?: Both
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
    parts: { name: Both; rows: { time: string; thai: string; reading: string }[] }[]
    tips: (Both & { thai: string })[]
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

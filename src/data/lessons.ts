import type { Both } from './text'
import { shelves as plan, type TopicPlan } from './topics'

type LessonWord = Both & {
  thai: string
  /** Syllables with a space between them. The mark on each one shows its tone, and none means mid. */
  reading: string
  note?: Both
  audio?: string
  image?: string
  /** False when the word or its meaning still has to be checked. It then stays off the site. */
  sure: boolean
}

/** What the pages use of a lesson. The files hold a little more, such as a summary. */
type Lesson = {
  groups: { title: Both; words: LessonWord[] }[]
  clock?: {
    parts: { name: Both; rows: { time: string; thai: string; reading: string; audio?: string }[] }[]
    tips: (Both & { thai: string; reading: string; audio?: string })[]
  }
}

export type Card = {
  thai: string
  reading?: string
  meaning: Both
  note?: Both
  audio?: string
  image?: string
}

/** A few words that belong together, small enough to learn in one go. */
type Section = { title: Both; cards: Card[] }
export type Topic = { id: string; title: Both; emoji: string; sections: Section[] }

// The files are named by date. This whole module is only downloaded for the Lessons page.
const files = import.meta.glob<Lesson>('./lessons/*.json', { eager: true, import: 'default' })
const lessons = Object.keys(files)
  .sort()
  .map((path) => files[path])

const cardOf = ({ thai, reading, note, audio, image, en, my }: LessonWord): Card => ({ thai, reading, note, audio, image, meaning: { en, my } })

const recorded = lessons.flatMap(({ groups }) => groups).map(({ title, words }) => ({ title, cards: words.filter(({ sure }) => sure).map(cardOf) }))
const cardByWord = new Map(recorded.flatMap(({ cards }) => cards).map((card) => [card.thai, card]))

const clock: Section[] = lessons.flatMap(({ clock: found }) =>
  found
    ? [
        ...found.parts.map(({ name, rows }) => ({
          title: name,
          cards: rows.map(({ time, thai, reading, audio }) => ({ thai, reading, audio, meaning: { en: time, my: time } })),
        })),
        {
          title: { en: 'Minutes and half past', my: 'မိနစ် နဲ့ နာရီခွဲ' },
          cards: found.tips.map(({ thai, reading, audio, en, my }) => {
            // A tip starts with the time and goes on to explain it.
            const [[time, note], [timeMy, noteMy]] = [en.split(/\. (.*)/), my.split(/။ (.*)/)]
            return { thai, reading, audio, meaning: { en: time, my: timeMy }, note: { en: note, my: noteMy } }
          }),
        },
      ]
    : [],
)

const filled = (sections: Section[]) => sections.filter(({ cards }) => cards.length > 0)

const topicOf = ({ id, title, emoji, sections, clockAfter }: TopicPlan): Topic => {
  const own = sections.map((section) => ({ title: section.title, cards: section.words.flatMap((word) => cardByWord.get(word) ?? []) }))
  return { id, title, emoji, sections: filled(clockAfter === undefined ? own : own.toSpliced(clockAfter, 0, ...clock)) }
}

const placed = new Set(plan.flatMap(({ topics }) => topics.flatMap(({ sections }) => sections.flatMap(({ words }) => words))))
/** Words of a new lesson that have no place in a topic yet. */
const unplaced = filled(recorded.map(({ title, cards }) => ({ title, cards: cards.filter(({ thai }) => !placed.has(thai)) })))
const newWords: Topic = { id: 'new', title: { en: 'New words', my: 'စကားလုံးအသစ်များ' }, emoji: '✨', sections: unplaced }

/** The topics, on shelves of topics that are alike. */
export const shelves = [
  ...(unplaced.length > 0 ? [{ id: newWords.id, title: newWords.title, topics: [newWords] }] : []),
  ...plan.map(({ id, title, topics }) => ({ id, title, topics: topics.map(topicOf) })),
]

export const topics = shelves.flatMap((shelf) => shelf.topics)
export const cardsOf = ({ sections }: Topic) => sections.flatMap(({ cards }) => cards)
/** Every word once, also when a class day repeats it. */
export const allCards = [...new Set(topics.flatMap(cardsOf))]

/** Where the topics are, or a topic, one of its sections or its quiz. Sections count from one. */
export const lessonLink = (screen: Record<string, string> = {}) => ({ pathname: '/lessons', search: `${new URLSearchParams(screen)}` })

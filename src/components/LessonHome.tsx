import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cardsOf, lessonLink, shelves, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { search } from '../lib/search'
import { ArrowIcon, CheckIcon } from './Icons'
import { WordList, type Sound } from './LessonParts'
import { Phrases } from './Phrases'

const shelfColors = ['bg-blue', 'bg-purple', 'bg-pink']

type TileProps = { topic: Topic; color: string; isLearned: (word: string) => boolean }

const TopicTile = ({ topic, color, isLearned }: TileProps) => {
  const { language, t, digits } = useLanguage()
  const cards = cardsOf(topic)
  const learned = cards.filter(({ thai }) => isLearned(thai)).length
  return (
    <Link to={lessonLink({ topic: topic.id })} className={`tile flex grow flex-col gap-2 px-3 pt-2.5 pb-4 text-white ${color}`}>
      <span className="flex items-center justify-between gap-2">
        <span aria-hidden="true" className="text-3xl leading-none">
          {topic.emoji}
        </span>
        <span className="flex items-center gap-1 text-sm font-semibold tabular-nums">
          {learned === cards.length ? <CheckIcon className="size-4" /> : `${digits(learned)}/${digits(cards.length)}`}
          <span className="sr-only">{t('learned')}</span>
        </span>
      </span>
      <span className="grow leading-snug font-extrabold in-lang-my:text-sm in-lang-my:leading-[1.8] sm:in-lang-my:text-base">
        <Phrases text={topic.title[language]} />
      </span>
      <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-black/30">
        <span className="block h-full rounded-full bg-yellow" style={{ width: `${(learned / cards.length) * 100}%` }} />
      </span>
    </Link>
  )
}

type Props = {
  sound: Sound
  isLearned: (word: string) => boolean
  /** How many words are due for review. */
  dueCount: number
  onReview: () => void
}

/** All the topics, a search through their words, and the words to review. */
export const LessonHome = ({ sound, isLearned, dueCount, onReview }: Props) => {
  const { language, t, digits } = useLanguage()
  const [wanted, setWanted] = useState('')
  const found = search(wanted)

  return (
    <>
      <h1 className="sr-only">{t('lessons')}</h1>
      <input
        type="search"
        value={wanted}
        onChange={(event) => setWanted(event.target.value)}
        aria-label={t('findWord')}
        placeholder={t('findWord')}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="h-12 w-full rounded-md bg-white px-4 ring-2 ring-quiet ring-inset placeholder:text-quiet sm:max-w-md"
      />
      {wanted.trim() ? (
        <div className="mt-4 max-w-2xl">
          <p role="status" className="mb-2 text-quiet">
            {found.length > 0 ? `${t('wordsFound')} ${digits(found.length)}` : t('noWordFound')}
          </p>
          <WordList cards={found} sound={sound} />
        </div>
      ) : (
        <>
          {dueCount > 0 && (
            <Link to={lessonLink({ review: '1' })} onClick={onReview} className="tile mt-3 flex items-center justify-between gap-3 bg-yellow px-4 pt-2 pb-4 sm:max-w-md">
              <span>
                <span className="block font-extrabold">{t('reviewToday')}</span>
                <span className="block text-sm">{t('reviewHint')}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-2xl font-extrabold tabular-nums">
                {digits(dueCount)} <ArrowIcon />
              </span>
            </Link>
          )}
          {shelves.map(({ id, title, topics }, index) => (
            <section key={id} aria-labelledby={`shelf-${id}`}>
              <h2 id={`shelf-${id}`} className="mt-6 mb-2 text-lg font-extrabold">
                {title[language]}
              </h2>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {topics.map((topic) => (
                  <li key={topic.id} className="flex">
                    <TopicTile topic={topic} color={shelfColors[index % shelfColors.length]} isLearned={isLearned} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </>
  )
}

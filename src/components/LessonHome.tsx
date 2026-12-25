import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cardsOf, lessonLink, shelves, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { search } from '../lib/search'
import { WordList, type Sound } from './LessonParts'
import { Phrases } from './Phrases'

const shelfColors = ['bg-blue', 'bg-purple', 'bg-pink']

const TopicTile = ({ topic, color }: { topic: Topic; color: string }) => {
  const { language, digits } = useLanguage()
  return (
    <Link to={lessonLink({ topic: topic.id })} className={`tile flex grow flex-col gap-2 px-3 pt-2.5 pb-4 text-white ${color}`}>
      <span className="flex items-center justify-between gap-2">
        <span aria-hidden="true" className="text-3xl leading-none">
          {topic.emoji}
        </span>
        <span className="text-sm font-semibold tabular-nums">{digits(cardsOf(topic).length)}</span>
      </span>
      <span className="leading-snug font-extrabold in-lang-my:text-sm in-lang-my:leading-[1.8] sm:in-lang-my:text-base">
        <Phrases text={topic.title[language]} />
      </span>
    </Link>
  )
}

/** All the topics, and a search through their words. */
export const LessonHome = ({ sound }: { sound: Sound }) => {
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
        shelves.map(({ id, title, topics }, index) => (
          <section key={id} aria-labelledby={`shelf-${id}`}>
            <h2 id={`shelf-${id}`} className="mt-6 mb-2 text-lg font-extrabold">
              {title[language]}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {topics.map((topic) => (
                <li key={topic.id} className="flex">
                  <TopicTile topic={topic} color={shelfColors[index % shelfColors.length]} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  )
}

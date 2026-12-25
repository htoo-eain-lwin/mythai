import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cardsOf, lessonLink, shelves, topics, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { search } from '../lib/search'
import { WordList, type Sound } from './LessonParts'
import { PageTitle } from './PageTitle'
import { Phrases } from './Phrases'

const shelfColors = ['bg-blue', 'bg-purple', 'bg-pink']

const TopicTile = ({ topic, color }: { topic: Topic; color: string }) => {
  const { language, t, digits } = useLanguage()
  return (
    <Link to={lessonLink({ topic: topic.id })} className={`tile flex grow flex-col gap-2 px-3 pt-2.5 pb-4 text-white ${color}`}>
      <span className="flex items-center justify-between gap-2">
        <span aria-hidden="true" className="text-3xl leading-none">
          {topic.emoji}
        </span>
        <span className="text-sm font-semibold tabular-nums">
          {digits(cardsOf(topic).length)} {t('wordCount')}
        </span>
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle label="lessons" count={topics.length} />
        {/* On a wide screen it ends where the tiles below it end, and starts where one of them starts. */}
        <input
          type="search"
          value={wanted}
          onChange={(event) => setWanted(event.target.value)}
          aria-label={t('findWord')}
          placeholder={t('findWord')}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="h-12 w-full rounded-md bg-white px-4 ring-2 ring-quiet ring-inset placeholder:text-quiet sm:w-1/2 lg:w-[calc(50%-0.25rem)]"
        />
      </div>
      <p role="status" className="lead mt-4 empty:hidden">
        {wanted.trim() && (found.length > 0 ? `${t('wordsFound')} ${digits(found.length)}` : t('noWordFound'))}
      </p>
      {found.length > 0 ? (
        <WordList cards={found} sound={sound} />
      ) : (
        shelves.map(({ id, title, topics: shelf }, index) => (
          <section key={id} aria-labelledby={`shelf-${id}`} className="mt-10 first-of-type:mt-6">
            <h2 id={`shelf-${id}`} className="section-title mb-4">
              {title[language]}
            </h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {shelf.map((topic) => (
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

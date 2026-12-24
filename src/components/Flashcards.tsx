import { useEffect, useState } from 'react'
import { Link, type To } from 'react-router-dom'
import type { Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { Meaning, Reading, Speaker, type Sound } from './LessonParts'

type Props = {
  cards: Card[]
  sound: Sound
  onLearn: (word: string) => void
  /** Where to go when the round is finished. */
  next: { to: To; label: string }
}

const button = 'tile px-3 pt-4 pb-5 text-center font-extrabold'

/** One word at a time with its meaning. Every word of the round is listed below, to jump to any of them. */
export const Flashcards = ({ cards, sound, onLearn, next }: Props) => {
  const { t } = useLanguage()
  const [index, setIndex] = useState(0)
  const [seen, setSeen] = useState<string[]>([])
  const card = cards.at(index)

  const { play } = sound
  const audio = card?.audio
  useEffect(() => {
    // Browsers block sound until the page has been tapped, for example when it is opened from a link.
    if (audio && navigator.userActivation?.hasBeenActive !== false) void play(audio)
  }, [audio, play])

  const advance = (word: string) => {
    onLearn(word)
    const after = [...seen, word]
    setSeen(after)
    // Words passed over by jumping ahead are picked up at the end.
    const isLeft = ({ thai }: Card) => !after.includes(thai)
    const ahead = cards.findIndex((item, position) => position > index && isLeft(item))
    const left = ahead >= 0 ? ahead : cards.findIndex(isLeft)
    setIndex(left >= 0 ? left : cards.length)
  }

  const restart = () => {
    setSeen([])
    setIndex(0)
  }

  return (
    <>
      <div className="flex min-h-72 flex-col items-center justify-center gap-2 rounded-md px-4 py-3 text-center ring-2 ring-rule ring-inset sm:min-h-80">
        {card ? (
          <>
            <p lang="th" className="font-thai text-4xl leading-[1.7] font-bold xs:text-5xl xs:leading-[1.6] sm:text-6xl sm:leading-[1.7]">
              {card.thai}
            </p>
            <div className="mb-2 flex items-center gap-3">
              <Speaker card={card} sound={sound} />
              {card.reading && <Reading text={card.reading} />}
            </div>
            <Meaning card={card} large />
          </>
        ) : (
          <>
            <h2 className="text-3xl font-extrabold">{t('wellDone')}</h2>
            <p className="max-w-sm">{t('comesBack')}</p>
          </>
        )}
      </div>
      {card ? (
        <button type="button" onClick={() => advance(card.thai)} className={`${button} bg-yellow`}>
          {t('next')}
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={restart} className={`${button} bg-rule`}>
            {t('oneMoreTime')}
          </button>
          {/* The next round replaces this one in the history, so it has to be scrolled to its top here. */}
          <Link to={next.to} replace onClick={() => window.scrollTo(0, 0)} className={`${button} bg-yellow`}>
            {next.label}
          </Link>
        </div>
      )}
      <ul className="flex flex-wrap gap-1.5 pt-1">
        {cards.map(({ thai }, position) => (
          <li key={thai}>
            <button
              type="button"
              lang="th"
              aria-current={position === index || undefined}
              onClick={() => setIndex(position)}
              className={`rounded-md px-2.5 font-thai leading-[2] font-semibold ring-2 ring-inset ${position === index ? 'bg-purple text-white ring-purple' : seen.includes(thai) ? 'bg-blue text-white ring-blue' : 'ring-rule'}`}
            >
              {thai}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

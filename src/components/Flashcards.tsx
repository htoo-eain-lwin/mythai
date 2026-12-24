import { useEffect, useState } from 'react'
import { Link, type To } from 'react-router-dom'
import type { Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { ArrowIcon, CheckIcon } from './Icons'
import { Meaning, NextBar, Reading, Speaker, type Sound } from './LessonParts'
import { Phrases } from './Phrases'

type Props = {
  cards: Card[]
  sound: Sound
  onLearn: (word: string) => void
  /** Where to go when the round is finished. */
  next: { to: To; label: string; hint?: string }
  /** When the words of the finished round come back. */
  doneText: string
}

/** The button that finished the round is gone, so the keyboard and a screen reader go on from here. */
const focus = (node: HTMLElement | null) => node?.focus({ preventScroll: true })

/** One word at a time with its meaning. Every word of the round is listed below, to jump to any of them. */
export const Flashcards = ({ cards, sound, onLearn, next, doneText }: Props) => {
  const { language, t } = useLanguage()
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
      {card ? (
        <div className="flex min-h-72 flex-col items-center justify-center gap-2 rounded-md px-4 py-3 text-center ring-2 ring-rule ring-inset sm:min-h-80">
          <p lang="th" className="font-thai text-4xl leading-[1.7] font-bold xs:text-5xl xs:leading-[1.6] sm:text-6xl sm:leading-[1.7]">
            {card.thai}
          </p>
          <div className="mb-2 flex items-center gap-3">
            <Speaker card={card} sound={sound} />
            {card.reading && <Reading text={card.reading} />}
          </div>
          <Meaning card={card} large />
        </div>
      ) : (
        <div className="flex min-h-72 animate-pop flex-col items-center justify-center gap-2 rounded-md bg-purple px-4 py-3 text-center text-white sm:min-h-80">
          <CheckIcon className="size-16 text-yellow" />
          <h2 ref={focus} tabIndex={-1} className="section-title outline-none">
            {t('wellDone')}
          </h2>
          <p className="max-w-sm">{doneText}</p>
        </div>
      )}
      <ul className="flex flex-wrap gap-2">
        {cards.map(({ thai }, position) => {
          const isCurrent = position === index
          const isSeen = seen.includes(thai)
          return (
            <li key={thai}>
              <button
                type="button"
                lang="th"
                aria-current={isCurrent || undefined}
                onClick={() => setIndex(position)}
                className={`flex min-h-11 items-center gap-1 rounded-md px-3 font-thai leading-[2] font-semibold ring-2 ring-inset ${isCurrent ? 'bg-ink text-white ring-ink' : isSeen ? 'bg-rule ring-rule' : 'ring-rule'}`}
              >
                {thai}
                {isSeen && (
                  <>
                    <CheckIcon className="size-4" />
                    <span lang={language} className="sr-only">
                      {t('learned')}
                    </span>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      <NextBar>
        {card ? (
          <button type="button" onClick={() => advance(card.thai)} className="tile action bg-yellow">
            {t('next')}
            <ArrowIcon />
          </button>
        ) : (
          <>
            {/* The next round replaces this one in the history, so it has to be scrolled to its top here. */}
            <Link to={next.to} replace onClick={() => window.scrollTo(0, 0)} className="tile action bg-yellow">
              <span>
                {next.hint && <span className="block text-sm font-medium">{next.hint}</span>}
                <Phrases text={next.label} />
              </span>
              <ArrowIcon />
            </Link>
            <button type="button" onClick={restart} className="tile action bg-rule">
              {t('oneMoreTime')}
            </button>
          </>
        )}
      </NextBar>
    </>
  )
}

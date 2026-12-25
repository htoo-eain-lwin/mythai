import { useEffect, useState } from 'react'
import { Link, type To } from 'react-router-dom'
import type { Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { answersFor, shuffled } from '../lib/quiz'
import { ArrowIcon, CheckIcon, CrossIcon } from './Icons'
import { NextBar, Reading, Speaker, type Sound } from './LessonParts'
import { Phrases } from './Phrases'
import { ThaiText } from './ThaiText'

const answerColors = ['bg-red', 'bg-blue', 'bg-purple', 'bg-pink']

/** The button that was pressed is gone, so the keyboard and a screen reader go on from here. */
const focus = (node: HTMLElement | null) => node?.focus({ preventScroll: true })

type QuestionProps = {
  card: Card
  /** Words to take wrong answers from. */
  nearby: Card[]
  /** The word is only heard until it is answered. */
  isHeard: boolean
  sound: Sound
  onNext: (isRight: boolean) => void
}

const Question = ({ card, nearby, isHeard, sound, onNext }: QuestionProps) => {
  const { language, t } = useLanguage()
  const [answers] = useState(() => answersFor(card, nearby))
  const [chosen, setChosen] = useState<Card | null>(null)
  const isRight = chosen === card
  const isHidden = isHeard && !chosen && !sound.failed

  const { play } = sound
  const { audio } = card
  useEffect(() => {
    // Browsers block sound until the page has been tapped, for example when it is opened from a link.
    if (audio && navigator.userActivation?.hasBeenActive !== false) void play(audio)
  }, [audio, play])

  // On a small phone the bar would cover the last answers and the note, so the page moves up when they matter.
  useEffect(() => {
    window.scrollTo(0, chosen ? document.documentElement.scrollHeight : 0)
  }, [chosen])

  return (
    <>
      <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-md px-4 py-3 sm:min-h-52 sm:gap-2 text-center ring-2 ring-rule ring-inset">
        <h2 ref={focus} tabIndex={-1} className="text-quiet outline-none">{t(isHidden ? 'askHeard' : 'askRead')}</h2>
        <p lang="th" className="font-thai text-3xl leading-[1.7] font-bold sm:text-5xl sm:leading-[1.7]">
          {isHidden ? '?' : card.thai}
        </p>
        <div className="flex items-center gap-3">
          <Speaker card={card} sound={sound} isNameless={isHidden} />
          {!isHidden && card.reading && <Reading text={card.reading} />}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2">
        {answers.map((answer, index) => {
          const isAnswer = answer === card
          return (
            <li key={answer.thai} className="flex">
              <button
                type="button"
                aria-disabled={chosen !== null}
                onClick={() => chosen ?? setChosen(answer)}
                className={`tile flex min-h-16 grow items-center justify-between gap-2 px-3 pt-2 pb-3 text-left font-extrabold in-lang-my:text-sm in-lang-my:leading-[1.8] sm:px-4 sm:in-lang-my:text-base text-white ${answerColors[index]} ${chosen && !isAnswer ? (answer === chosen ? 'opacity-60' : 'opacity-25') : ''}`}
              >
                <span>
                  <ThaiText text={answer.meaning[language]} />
                </span>
                {chosen && isAnswer && <CheckIcon className="size-6" />}
                {chosen && answer === chosen && !isAnswer && <CrossIcon className="size-6" />}
              </button>
            </li>
          )
        })}
      </ul>
      {chosen && card.note && (
        <p className="text-sm text-quiet">
          <ThaiText text={card.note[language]} />
        </p>
      )}
      <NextBar>
        <p role="status" className="text-center font-extrabold">
          {chosen && t(isRight ? 'verdictRight' : 'quizWrong')}
        </p>
        {chosen && (
          <button type="button" onClick={() => onNext(isRight)} className="tile action bg-yellow">
            {t('next')}
            <ArrowIcon />
          </button>
        )}
      </NextBar>
    </>
  )
}

type Props = {
  cards: Card[]
  /** The words of the same topic, for the wrong answers. */
  nearby: Card[]
  sound: Sound
  /** Where to go when the quiz is finished. */
  next: { to: To; label: string; hint?: string }
}

/** Asks for the meaning of every word. A word that was missed is asked again at the end, until it is right. */
export const Quiz = ({ cards, nearby, sound, next }: Props) => {
  const { t, digits } = useLanguage()
  const [left, setLeft] = useState(() => shuffled(cards))
  const [asked, setAsked] = useState(0)
  const [missed, setMissed] = useState<string[]>([])
  const card = left.at(0)
  const done = cards.length - left.length

  const answer = (current: Card, isRight: boolean) => {
    const others = left.slice(1)
    if (!isRight) setMissed([...new Set([...missed, current.thai])])
    setLeft(isRight ? others : [...others, current])
    setAsked(asked + 1)
  }

  const restart = () => {
    setLeft(shuffled(cards))
    setMissed([])
    setAsked(0)
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-2 grow overflow-hidden rounded-full bg-rule">
          <span className="block h-full rounded-full bg-purple transition-[width]" style={{ width: `${(done / cards.length) * 100}%` }} />
        </span>
        <span className="text-sm font-extrabold tabular-nums">
          {digits(done)}/{digits(cards.length)}
        </span>
      </div>
      {card ? (
        // Every other word is only heard, so that listening is practised too.
        <Question key={asked} card={card} nearby={[...cards, ...nearby]} isHeard={asked % 2 === 1 && card.audio !== undefined} sound={sound} onNext={(isRight) => answer(card, isRight)} />
      ) : (
        <>
          <div className="flex min-h-72 animate-pop flex-col items-center justify-center gap-2 rounded-md bg-purple px-4 py-3 text-center text-white sm:min-h-80">
            <CheckIcon className="size-16 text-yellow" />
            <h2 ref={focus} tabIndex={-1} className="section-title outline-none">
              {t('wellDone')}
            </h2>
            <p className="text-lg font-extrabold">
              {t('firstTry')} {digits(cards.length - missed.length)}/{digits(cards.length)}
            </p>
          </div>
          <NextBar>
            {/* The next quiz replaces this one in the history, so it has to be scrolled to its top here. */}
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
          </NextBar>
        </>
      )}
    </>
  )
}

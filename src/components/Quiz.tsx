import { useEffect, useState } from 'react'
import { Link, type To } from 'react-router-dom'
import type { Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { focus } from '../lib/focus'
import { answersFor, shuffled } from '../lib/quiz'
import { ArrowIcon, CheckIcon, CrossIcon } from './Icons'
import { NextBar, Speaker, WordList, type Sound } from './LessonParts'
import { Phrases } from './Phrases'
import { Reading } from './Reading'
import { ThaiText } from './ThaiText'

const answerColors = ['bg-red', 'bg-blue', 'bg-purple', 'bg-pink']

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

  const colorOf = (answer: Card, index: number) => {
    if (!chosen || answer === card) return `${answerColors[index]} text-white`
    return answer === chosen ? 'bg-ink text-white' : 'bg-rule text-ink'
  }

  return (
    // On a wide screen the question is on the left, and the answers and what follows them on the right.
    <div className="contents gap-x-10 gap-y-3 lg:grid lg:grid-cols-2 lg:items-start">
      <div className="flex min-h-40 flex-col items-center justify-center gap-1 rounded-md px-4 py-3 text-center ring-2 ring-rule ring-inset sm:min-h-52 sm:gap-2 lg:row-span-3 lg:min-h-70">
        <h2 ref={focus} tabIndex={-1} className="text-quiet outline-none">{t(isHidden ? 'askHeard' : 'askRead')}</h2>
        <p lang="th" className="font-thai text-3xl leading-[1.7] font-bold sm:text-5xl sm:leading-[1.7]">
          {isHidden ? '?' : card.thai}
        </p>
        <div className="flex items-center gap-3">
          <Speaker card={card} sound={sound} isNameless={isHidden} />
          {!isHidden && card.reading && <Reading text={card.reading} />}
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {answers.map((answer, index) => {
          const isAnswer = answer === card
          return (
            <li key={answer.thai} className="flex">
              <button
                type="button"
                aria-disabled={chosen !== null}
                onClick={() => chosen ?? setChosen(answer)}
                className={`tile flex min-h-16 grow items-center justify-between gap-2 px-3 pt-2 pb-3 text-left font-extrabold in-lang-my:text-sm in-lang-my:leading-[1.8] sm:px-4 sm:in-lang-my:text-base ${colorOf(answer, index)}`}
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
        <p className="note">
          <ThaiText text={card.note[language]} />
        </p>
      )}
      <NextBar>
        <p role="status" className="text-center font-extrabold">
          {chosen && t(isRight ? 'verdictRight' : 'quizWrong')}
          {chosen && !isRight && <span className="sr-only"> {card.meaning[language]}</span>}
        </p>
        {chosen && (
          <button type="button" onClick={() => onNext(isRight)} className="tile action bg-yellow">
            {t('next')}
            <ArrowIcon />
          </button>
        )}
      </NextBar>
    </div>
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
          <div className="flex min-h-44 animate-pop flex-col items-center justify-center gap-1 rounded-md bg-purple px-4 py-3 text-center text-white sm:min-h-52">
            <CheckIcon className="size-12 text-yellow" />
            <h2 ref={focus} tabIndex={-1} className="section-title outline-none">
              {t('wellDone')}
            </h2>
            <p className="text-lg font-extrabold">
              {t('firstTry')} {digits(cards.length - missed.length)}/{digits(cards.length)}
            </p>
          </div>
          {/* On a wide screen both buttons stand above the words, with the next quiz first. */}
          <button type="button" onClick={restart} className="tile action bg-rule sm:order-1 sm:w-80">
            {t('oneMoreTime')}
          </button>
          {missed.length > 0 && (
            <section className="sm:order-2">
              <h3 className="sub-title mt-3">{t('missedWords')}</h3>
              <WordList cards={cards.filter(({ thai }) => missed.includes(thai))} sound={sound} />
            </section>
          )}
          <NextBar>
            {/* It replaces this quiz in the history, so the page it opens has to be scrolled to its top here. */}
            <Link to={next.to} replace onClick={() => window.scrollTo(0, 0)} className="tile action bg-yellow sm:w-80">
              <span>
                {next.hint && <span className="block text-sm font-medium">{next.hint}</span>}
                <Phrases text={next.label} />
              </span>
              <ArrowIcon />
            </Link>
          </NextBar>
        </>
      )}
    </>
  )
}

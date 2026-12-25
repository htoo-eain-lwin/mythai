import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { lessonLink, type Section, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { ArrowIcon, CheckIcon, ChevronIcon } from './Icons'
import { ToneKey, WordList, type Sound } from './LessonParts'
import { Phrases } from './Phrases'

type Props = {
  topic: Topic
  /** The section the address asks for, from zero, or -1. */
  asked: number
  sound: Sound
  isLearned: (word: string) => boolean
}

/** The sections of a topic. An open one shows its words and the way to practise them. */
export const LessonTopic = ({ topic, asked, sound, isLearned }: Props) => {
  const { language, t, digits } = useLanguage()
  const navigate = useNavigate()
  const isDone = ({ cards }: Section) => cards.every(({ thai }) => isLearned(thai))
  // Only chosen when the page opens: nothing opens or closes by itself after that.
  const [first] = useState(() => (asked >= 0 ? asked : topic.sections.findIndex((section) => !isDone(section))))
  const askedSection = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    askedSection.current?.scrollIntoView()
  }, [])

  return (
    <>
      <ToneKey />
      {topic.sections.map((section, index) => (
        <details
          key={index}
          ref={index === asked ? askedSection : undefined}
          open={index === first}
          // The browser's Back button then returns to the part that was open.
          onToggle={({ currentTarget }) => currentTarget.open && navigate(lessonLink({ topic: topic.id, section: `${index + 1}` }), { replace: true })}
          className="group scroll-mt-[calc(var(--header)-1rem)]"
        >
          <summary className="tile flex min-h-14 list-none items-center gap-3 bg-rule px-4 pt-2 pb-3 [&::-webkit-details-marker]:hidden">
            <ChevronIcon className="size-5 transition-transform group-open:rotate-90" />
            <h2 className="grow leading-snug font-extrabold in-lang-my:leading-[1.7]">
              <Phrases text={section.title[language]} />
            </h2>
            {isDone(section) ? (
              <span>
                <CheckIcon />
                <span className="sr-only">{t('learned')}</span>
              </span>
            ) : (
              <span className="font-medium tabular-nums">{digits(section.cards.length)}</span>
            )}
          </summary>
          <WordList cards={section.cards} sound={sound} />
          <Link to={lessonLink({ topic: topic.id, section: `${index + 1}`, view: 'cards' })} className="tile action mt-3 mb-4 bg-yellow">
            {t('practise')}
            <ArrowIcon />
          </Link>
        </details>
      ))}
    </>
  )
}

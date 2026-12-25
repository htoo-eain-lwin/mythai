import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { lessonLink, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { ArrowIcon, ChevronIcon } from './Icons'
import { NextBar, ToneKey, WordList, type Sound } from './LessonParts'
import { Phrases } from './Phrases'

type Props = {
  topic: Topic
  /** The section the address asks for, from zero, or -1. */
  asked: number
  sound: Sound
}

/** The sections of a topic. An open one shows its words and a quiz about them. */
export const LessonTopic = ({ topic, asked, sound }: Props) => {
  const { language, t, digits } = useLanguage()
  const navigate = useNavigate()
  // Only chosen when the page opens: nothing opens or closes by itself after that.
  const [first] = useState(Math.max(asked, 0))
  const askedSection = useRef<HTMLDetailsElement>(null)
  // The first section is in view anyway, below the title and the tone colours.
  useEffect(() => {
    if (asked > 0) askedSection.current?.scrollIntoView()
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- only when the page opens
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
          className="group scroll-mt-12"
        >
          <summary className="tile flex min-h-14 list-none items-center gap-3 bg-rule px-4 pt-2 pb-3 [&::-webkit-details-marker]:hidden">
            <ChevronIcon className="size-5 transition-transform group-open:rotate-90" />
            <h2 className="grow leading-snug font-extrabold in-lang-my:leading-[1.7]">
              <Phrases text={section.title[language]} />
            </h2>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {digits(section.cards.length)} {t('wordCount')}
            </span>
          </summary>
          <WordList cards={section.cards} sound={sound} />
          <NextBar>
            <Link to={lessonLink({ topic: topic.id, section: `${index + 1}`, view: 'quiz' })} className="tile action bg-yellow sm:w-80">
              {t('startQuiz')}
              <ArrowIcon />
            </Link>
          </NextBar>
        </details>
      ))}
    </>
  )
}

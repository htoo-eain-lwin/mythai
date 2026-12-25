import { useEffect, type ReactNode } from 'react'
import { Link, useSearchParams, type To } from 'react-router-dom'
import { cardsOf, lessonLink, topics, type Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { preload } from '../lib/sounds'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { ArrowIcon } from './Icons'
import { LessonHome } from './LessonHome'
import { LessonTopic } from './LessonTopic'
import { Phrases } from './Phrases'
import { Quiz } from './Quiz'

type ScreenProps = {
  title: string
  back: To
  /** Keeps the title in view while a long list scrolls. */
  isSticky?: boolean
  children: ReactNode
}

/** A screen with a way back. On a phone it fills the screen, so that the bar of a quiz stays at the bottom. */
const Screen = ({ title, back, isSticky = false, children }: ScreenProps) => {
  const { t } = useLanguage()
  return (
    <div className="-mb-20 flex max-w-2xl flex-col gap-3 max-sm:min-h-[calc(100svh-4rem-var(--tabs))]">
      <div className={`flex items-center gap-3 bg-white ${isSticky ? 'sticky top-(--header) z-10 -mt-2 py-2' : ''}`}>
        <Link to={back} aria-label={t('back')} className="tile grid size-12 shrink-0 place-items-center bg-rule pb-1">
          <ArrowIcon className="size-6 rotate-180" />
        </Link>
        <h1 className="min-w-0 text-xl leading-snug font-extrabold in-lang-my:leading-[1.7]">
          <Phrases text={title} />
        </h1>
      </div>
      {children}
    </div>
  )
}

const soundsOf = (cards: Card[]) => cards.flatMap(({ audio }) => audio ?? [])

/** Shows the topics, one of them or a quiz, whichever the address asks for. */
export const LessonsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params] = useSearchParams()
  const topic = topics.find(({ id }) => id === params.get('topic'))
  const sectionIndex = Number(params.get('section') ?? 0) - 1
  const section = topic?.sections[sectionIndex]

  useEffect(() => {
    if (topic) void preload(soundsOf(cardsOf(topic)))
  }, [topic])

  const sound = { play, playing, failed }
  const home = lessonLink()

  const screen = () => {
    if (topic && section && params.get('view') === 'quiz') {
      const next = topic.sections.at(sectionIndex + 1)
      return (
        <Screen title={section.title[language]} back={lessonLink({ topic: topic.id, section: `${sectionIndex + 1}` })}>
          <Quiz
            key={`${topic.id} ${sectionIndex}`}
            cards={section.cards}
            nearby={cardsOf(topic)}
            sound={sound}
            next={
              next
                ? { to: lessonLink({ topic: topic.id, section: `${sectionIndex + 2}`, view: 'quiz' }), label: next.title[language], hint: t('nextPart') }
                : { to: home, label: t('lessons') }
            }
          />
        </Screen>
      )
    }
    if (topic) {
      return (
        <Screen title={topic.title[language]} back={home} isSticky>
          <LessonTopic key={topic.id} topic={topic} asked={section ? sectionIndex : -1} sound={sound} />
        </Screen>
      )
    }
    return <LessonHome sound={sound} />
  }

  return (
    <>
      {screen()}
      <AudioError show={failed} />
    </>
  )
}

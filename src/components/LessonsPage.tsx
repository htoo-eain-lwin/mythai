import { useEffect, type MouseEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams, type To } from 'react-router-dom'
import { cardsOf, lessonLink, topics, type Card } from '../data/lessons'
import { focus } from '../lib/focus'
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
  const navigate = useNavigate()
  /** Really goes back when it can, so that the screen before opens at the place it was left. `idx` is where React Router counts the steps. */
  const goBack = (event: MouseEvent) => {
    if (!(window.history.state?.idx > 0) || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    void navigate(-1)
  }
  return (
    <div className="-mb-20 flex flex-col gap-3 max-sm:min-h-[calc(100svh-4rem-var(--tabs))]">
      <div className={`flex items-center gap-3 bg-white ${isSticky ? 'sticky top-(--header) z-10 -mt-2 py-2' : ''}`}>
        <Link to={back} replace onClick={goBack} aria-label={t('back')} className="tile icon-button bg-rule">
          <ArrowIcon className="size-6 rotate-180" />
        </Link>
        <h1 ref={focus} tabIndex={-1} className="section-title min-w-0 outline-none leading-snug in-lang-my:leading-[1.6]">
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
  const isQuiz = section !== undefined && params.get('view') === 'quiz'

  const title = `${(isQuiz ? section.title : topic?.title)?.[language] ?? t('lessons')} · My Thai`
  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (topic) void preload(soundsOf(cardsOf(topic)))
  }, [topic])

  const sound = { play, playing, failed }
  const home = lessonLink()

  const screen = () => {
    if (topic && isQuiz) {
      const next = topic.sections.at(sectionIndex + 1)
      return (
        <Screen key="quiz" title={section.title[language]} back={lessonLink({ topic: topic.id, section: `${sectionIndex + 1}` })}>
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
        <Screen key={topic.id} title={topic.title[language]} back={home} isSticky>
          <LessonTopic topic={topic} asked={section ? sectionIndex : -1} sound={sound} />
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

import { useEffect, useState, type ReactNode } from 'react'
import { Link, useSearchParams, type To } from 'react-router-dom'
import { dayOf, lessonLink, topicsOf, type Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { useProgress } from '../lib/progress'
import { reloadForUpdate } from '../lib/reload'
import { useAudio } from '../lib/useAudio'
import { useLesson } from '../lib/useLesson'
import { AudioError } from './AudioError'
import { Flashcards } from './Flashcards'
import { ArrowIcon } from './Icons'
import { LessonHome } from './LessonHome'
import { Meaning, NextBar, Reading, Speaker, ToneKey, type Sound } from './LessonParts'
import { LessonStatus } from './LessonStatus'
import { Phrases } from './Phrases'

type RoundProps = {
  title: string
  back: To
  audioFailed: boolean
  /** Keeps the title in view while a long list scrolls. */
  isSticky?: boolean
  children: ReactNode
}

/** The words of one round, as a list or as cards. On a phone it fills the screen, so that the bar at the end stays at the bottom. */
const Round = ({ title, back, audioFailed, isSticky = false, children }: RoundProps) => {
  const { t } = useLanguage()
  return (
    <div className="-mb-20 flex max-w-2xl flex-col gap-3 max-sm:min-h-[calc(100svh-7rem)]">
      <div className={`flex items-center gap-3 bg-white ${isSticky ? 'sticky top-(--header) z-10 -mt-2 py-2' : ''}`}>
        <Link to={back} aria-label={t('back')} className="tile grid size-12 shrink-0 place-items-center bg-rule pb-1">
          <ArrowIcon className="size-6 rotate-180" />
        </Link>
        <h1 className="min-w-0 text-xl leading-snug font-extrabold in-lang-my:leading-[1.7]">
          <Phrases text={title} />
        </h1>
      </div>
      {children}
      <AudioError show={audioFailed} />
    </div>
  )
}

const WordList = ({ cards, sound }: { cards: Card[]; sound: Sound }) => (
  <>
    <ToneKey />
    <ul>
      {cards.map((card) => (
        <li key={card.thai} className="flex items-start gap-3 border-b border-rule py-3">
          <Speaker card={card} sound={sound} />
          <div className="grid grow gap-x-4 sm:grid-cols-2">
            <div>
              <p lang="th" className="font-thai text-2xl leading-[1.7] font-bold">
                {card.thai}
              </p>
              {card.reading && <Reading text={card.reading} />}
            </div>
            <Meaning card={card} />
          </div>
        </li>
      ))}
    </ul>
  </>
)

/** Shows a lesson, one of its rounds or a review, whichever the address asks for. */
export const LessonsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed: audioFailed } = useAudio()
  const { learn, isLearned, due, isOutdated } = useProgress()
  const [params] = useSearchParams()
  // Answering changes what is due, so a review keeps the cards it started with.
  const [review, setReview] = useState<Card[]>([])

  const day = dayOf(params.get('lesson'))
  const { lesson, ...status } = useLesson(day)
  const topics = lesson ? topicsOf(lesson) : []
  const topicIndex = topics.findIndex(({ id }) => id === params.get('topic'))
  const reviewing = params.has('review') && review.length > 0

  // The site was published again while this page was open. A round in progress is never interrupted.
  const needsReload = status.isGone || (isOutdated && !reviewing && !params.has('topic'))
  useEffect(() => {
    if (needsReload) reloadForUpdate()
  }, [needsReload])

  const sound = { play, playing }

  if (reviewing) {
    const home = lessonLink(day)
    return (
      <Round title={t('reviewToday')} back={home} audioFailed={audioFailed}>
        <Flashcards key="review" cards={review} sound={sound} onLearn={learn} doneText={t('comesBackLater')} next={{ to: home, label: t('lessons') }} />
      </Round>
    )
  }

  if (topicIndex >= 0) {
    const topic = topics[topicIndex]
    const next = topics.at(topicIndex + 1)
    const home = lessonLink(day, topic.isClock ? { part: 'clock' } : {})
    const list = lessonLink(day, { topic: topic.id })
    if (params.get('view') === 'cards') {
      return (
        <Round title={topic.title[language]} back={list} audioFailed={audioFailed}>
          <Flashcards
            key={`${day} ${topic.id}`}
            cards={topic.cards}
            sound={sound}
            onLearn={(word) => learn(word, day)}
            doneText={t('comesBack')}
            next={next ? { to: lessonLink(day, { topic: next.id }), label: next.title[language], hint: t('nextTopic') } : { to: home, label: t('lessons') }}
          />
        </Round>
      )
    }
    return (
      <Round title={topic.title[language]} back={home} audioFailed={audioFailed} isSticky>
        <WordList cards={topic.cards} sound={sound} />
        <NextBar>
          <Link to={lessonLink(day, { topic: topic.id, view: 'cards' })} className="tile action bg-yellow">
            {t('practise')}
            <ArrowIcon />
          </Link>
        </NextBar>
      </Round>
    )
  }

  // A link straight to a round waits for its words, instead of showing the lesson first.
  if (!lesson && params.has('topic')) return <LessonStatus {...status} />

  return <LessonHome day={day} lesson={lesson} topics={topics} status={status} isLearned={isLearned} dueCount={due.length} onReview={() => setReview(due.toSorted(() => Math.random() - 0.5))} />
}

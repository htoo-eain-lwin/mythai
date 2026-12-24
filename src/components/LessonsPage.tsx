import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dayOf, days, topicsOf, type Card, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { useProgress } from '../lib/progress'
import { reloadForUpdate } from '../lib/reload'
import { useAudio } from '../lib/useAudio'
import { useLesson } from '../lib/useLesson'
import { AudioError } from './AudioError'
import { Flashcards } from './Flashcards'
import { Meaning, Reading, Speaker, ToneKey } from './LessonParts'

// Written out, because browsers often have no Burmese month names.
const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  my: ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'],
}
const burmese = (number: number) => String(number).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)])

const arrow = 'tile grid size-12 shrink-0 place-items-center bg-purple pb-1 text-2xl font-extrabold text-white'

const LessonStatus = ({ failed, isGone, retry }: { failed: boolean; isGone: boolean; retry: () => void }) => {
  const { t } = useLanguage()
  if (!failed) {
    return (
      <p role="status" className="animate-late py-8 text-quiet">
        {t('loading')}
      </p>
    )
  }
  return (
    // A missing file first makes the page reload, so its message waits a moment.
    <div role="alert" className={`flex flex-col items-start gap-3 py-8 ${isGone ? 'animate-late' : ''}`}>
      <p>{t(isGone ? 'lessonGone' : 'lessonFailed')}</p>
      <button type="button" onClick={isGone ? () => window.location.reload() : retry} className="tile bg-yellow px-5 pt-2.5 pb-3.5 font-extrabold">
        {t('tryAgain')}
      </button>
    </div>
  )
}

export const LessonsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const { learn, due, isOutdated } = useProgress()
  const [params, setParams] = useSearchParams()
  // Answering changes what is due, so a review keeps the cards it started with.
  const [review, setReview] = useState<Card[]>([])

  const day = dayOf(params.get('lesson'))
  const position = days.indexOf(day)
  const { lesson, ...status } = useLesson(day)
  const topics = lesson ? topicsOf(lesson) : []
  const topicIndex = topics.findIndex(({ id }) => id === params.get('topic'))
  const topic = topics.at(topicIndex)
  const reviewing = params.has('review') && review.length > 0

  // The site was published again while this page was open. A round in progress is never interrupted.
  const needsReload = status.isGone || (isOutdated && !reviewing && !params.has('topic'))
  useEffect(() => {
    if (needsReload) reloadForUpdate()
  }, [needsReload])

  const sound = { play, playing }
  const to = (more: Record<string, string> = {}, target = day) => ({ search: `?${new URLSearchParams({ lesson: target, ...more })}` })
  const dateOf = (date: string) => {
    const [year, month, dayOfMonth] = date.split('-').map(Number)
    return language === 'my' ? `${burmese(year)} ${months.my[month - 1]} ${burmese(dayOfMonth)}` : `${dayOfMonth} ${months.en[month - 1]} ${year}`
  }

  if (reviewing || (topicIndex >= 0 && topic)) {
    const isList = !reviewing && params.get('view') !== 'cards'
    const title = reviewing || !topic ? t('reviewToday') : topic.title[language]
    const next = topics.at(topicIndex + 1)
    const home = to(!reviewing && topic?.isClock ? { part: 'clock' } : {})
    return (
      <div className="mx-auto -mb-16 flex max-w-2xl flex-col gap-3 pt-3">
        <div className={`flex items-center gap-3 bg-white ${isList ? 'sticky top-(--header) z-10 py-2' : ''}`}>
          <Link to={isList || reviewing ? home : to({ topic: topic!.id })} aria-label={t('back')} className={arrow}>
            ‹
          </Link>
          <h1 className="grow text-lg leading-snug font-extrabold in-lang-my:leading-[1.7]">{title}</h1>
          {isList && (
            <Link to={to({ topic: topic!.id, view: 'cards' })} className="tile shrink-0 bg-yellow px-3 pt-2.5 xs:px-5 pb-3.5 font-extrabold">
              {t('practise')}
            </Link>
          )}
        </div>
        {isList && <ToneKey />}
        {isList ? (
          <ul>
            {topic!.cards.map((card) => (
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
        ) : (
          <Flashcards
            key={reviewing ? 'review' : `${day} ${topic!.id}`}
            cards={reviewing ? review : topic!.cards}
            sound={sound}
            onLearn={(word) => learn(word, reviewing ? undefined : day)}
            next={next && !reviewing ? { to: to({ topic: next.id }), label: `${t('nextTopic')}: ${next.title[language]}` } : { to: home, label: t('lessons') }}
          />
        )}
        <AudioError show={failed} />
      </div>
    )
  }

  // A link straight to a round waits for its words, instead of showing the lesson first.
  if (!lesson && params.has('topic')) return <LessonStatus {...status} />

  const step = (target: string | undefined, label: string, sign: string) =>
    target ? (
      <Link to={to({}, target)} replace aria-label={label} className={arrow}>
        {sign}
      </Link>
    ) : (
      // Keeps the date in place at the first and last lesson.
      <span className="size-12 shrink-0" />
    )

  const tile = ({ id, title }: Topic, color: string) => (
    <li key={id} className="flex">
      <Link to={to({ topic: id })} className={`tile flex min-h-16 grow items-center px-3 pt-2 pb-3 leading-snug font-extrabold in-lang-my:leading-[1.7] ${color}`}>
        {title[language]}
      </Link>
    </li>
  )
  const part = lesson?.clock && params.get('part') === 'clock' ? 'clock' : 'words'

  return (
    <div className="-mb-12 pt-4 sm:pt-8">
      <h1 className="sr-only">{t('lessons')}</h1>
      {days.length > 1 ? (
        <div className="flex items-center gap-2 sm:max-w-md">
          {step(days[position + 1], t('earlierLesson'), '‹')}
          <div className="relative min-w-0 grow">
            <select
              aria-label={t('lessonDate')}
              value={day}
              onChange={(event) => setParams({ lesson: event.target.value }, { replace: true })}
              className="h-12 w-full appearance-none rounded-md bg-white px-10 text-center font-extrabold [text-align-last:center] ring-2 ring-rule ring-inset"
            >
              {days.map((item) => (
                <option key={item} value={item}>
                  {dateOf(item)}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          {step(days[position - 1], t('laterLesson'), '›')}
        </div>
      ) : (
        <p className="text-quiet">{dateOf(day)}</p>
      )}
      {due.length > 0 && (
        <Link
          to={to({ review: '1' })}
          onClick={() => setReview(due.toSorted(() => Math.random() - 0.5))}
          className="tile mt-3 flex items-center justify-between gap-3 bg-yellow px-4 pt-2 pb-4 sm:max-w-md"
        >
          <span>
            <span className="block font-extrabold">{t('reviewToday')}</span>
            <span className="block text-sm">{t('reviewHint')}</span>
          </span>
          <span className="shrink-0 text-2xl font-extrabold tabular-nums">{due.length}</span>
        </Link>
      )}
      {lesson ? (
        <>
          <h2 className={`mb-2 text-xl font-extrabold ${days.length > 1 || due.length > 0 ? 'mt-4' : ''}`}>{lesson.title[language]}</h2>
          {lesson.clock && (
            <nav className="mb-2 grid grid-cols-2 gap-2 sm:max-w-md">
              {(['words', 'clock'] as const).map((item) => (
                <Link
                  key={item}
                  to={to(item === 'clock' ? { part: item } : {})}
                  replace
                  aria-current={item === part ? 'page' : undefined}
                  className={`border-b-4 py-2 text-center font-extrabold ${item === part ? 'border-purple' : 'border-rule text-quiet'}`}
                >
                  {t(item === 'clock' ? 'thaiClock' : 'vocabulary')}
                </Link>
              ))}
            </nav>
          )}
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {topics.filter(({ isClock }) => isClock === (part === 'clock')).map((item) => tile(item, item.isClock ? 'bg-pink text-white' : 'bg-blue text-white'))}
          </ul>
        </>
      ) : (
        <LessonStatus {...status} />
      )}
    </div>
  )
}

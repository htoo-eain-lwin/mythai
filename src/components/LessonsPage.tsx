import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { lessons, topicsOf, type Card, type Lesson, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { useProgress } from '../lib/progress'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { Flashcards } from './Flashcards'
import { Meaning, Reading, Speaker, ToneKey } from './LessonParts'

// Written out, because browsers often have no Burmese month names.
const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  my: ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'],
}
const burmese = (number: number) => String(number).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)])

const allCards = [...new Map(lessons.flatMap(topicsOf).flatMap(({ cards }) => cards.map((card) => [card.thai, card]))).values()]
const arrow = 'tile grid size-12 shrink-0 place-items-center bg-purple pb-1 text-2xl font-extrabold text-white'
const textLink = 'font-extrabold underline decoration-2 underline-offset-4'

export const LessonsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const { answer, isKnown, isDue } = useProgress()
  const [params, setParams] = useSearchParams()
  const [meaningFirst, setMeaningFirst] = useState(false)
  // Answering changes what is due, so a review keeps the cards it started with.
  const [review, setReview] = useState<Card[]>([])

  const found = lessons.findIndex(({ id }) => id === params.get('lesson'))
  const position = Math.max(found, 0)
  const lesson = lessons[position]
  const topics = topicsOf(lesson)
  const topicIndex = topics.findIndex(({ id }) => id === params.get('topic'))
  const topic = topics.at(topicIndex)
  const reviewing = params.has('review') && review.length > 0

  const sound = { play, playing }
  const due = allCards.filter(({ thai }) => isDue(thai))
  const to = (more: Record<string, string> = {}, { id }: Lesson = lesson) => ({ search: `?${new URLSearchParams({ lesson: id, ...more })}` })
  const dateOf = ({ date }: Lesson) => {
    const [year, month, day] = date.split('-').map(Number)
    return language === 'my' ? `${burmese(year)} ${months.my[month - 1]} ${burmese(day)}` : `${day} ${months.en[month - 1]} ${year}`
  }

  if (reviewing || (topicIndex >= 0 && topic)) {
    const isList = !reviewing && params.get('view') === 'list'
    const title = reviewing || !topic ? t('reviewToday') : topic.title[language]
    const next = topics.at(topicIndex + 1)
    const home = to(!reviewing && topic?.isClock ? { part: 'clock' } : {})
    return (
      <div className={`mx-auto flex max-w-2xl flex-col gap-3 pt-3 ${isList ? '' : '-mb-20 h-[calc(100dvh-4rem)] max-h-[46rem] min-h-[27rem] pb-4'}`}>
        <div className="flex items-center gap-3">
          <Link to={home} aria-label={t('back')} className={arrow}>
            ‹
          </Link>
          <h1 className="grow text-lg leading-snug font-extrabold in-lang-my:leading-[1.7]">{title}</h1>
          {isList ? (
            <Link to={to({ topic: topic!.id })} replace className={textLink}>
              {t('practise')}
            </Link>
          ) : (
            <button type="button" onClick={() => setMeaningFirst(!meaningFirst)} className="shrink-0 rounded-md px-2 py-1 text-sm ring-2 ring-rule ring-inset">
              {t(meaningFirst ? 'meaningFirst' : 'thaiFirst')} ⇄
            </button>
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
          <>
            <Flashcards key={`${reviewing ? 'review' : `${lesson.id} ${topic!.id}`} ${meaningFirst}`} cards={reviewing ? review : topic!.cards} sound={sound} meaningFirst={meaningFirst} onAnswer={answer}>
              <Link to={next && !reviewing ? to({ topic: next.id }) : home} replace className="tile bg-yellow px-5 pt-3 pb-4 font-extrabold">
                {next && !reviewing ? `${t('nextTopic')}: ${next.title[language]}` : t('lessons')}
              </Link>
            </Flashcards>
            {!reviewing && (
              <Link to={to({ topic: topic!.id, view: 'list' })} replace className="self-center text-sm text-quiet underline underline-offset-4">
                {t('allWords')}
              </Link>
            )}
          </>
        )}
        <AudioError show={failed} />
      </div>
    )
  }

  const step = (target: Lesson | undefined, label: string, sign: string) =>
    target ? (
      <Link to={to({}, target)} replace aria-label={label} className={arrow}>
        {sign}
      </Link>
    ) : (
      // Keeps the date in place at the first and last lesson.
      <span className="size-12 shrink-0" />
    )

  const tile = ({ id, title, cards }: Topic, color: string) => {
    const known = cards.filter(({ thai }) => isKnown(thai)).length
    return (
      <li key={id} className="flex">
        <Link to={to({ topic: id })} className={`tile flex grow flex-col justify-between gap-1 px-3 pt-2 pb-4 ${color}`}>
          <span className="leading-snug font-extrabold in-lang-my:leading-[1.7]">{title[language]}</span>
          <span className="text-sm tabular-nums">
            {known}/{cards.length} {t('known')}
          </span>
        </Link>
      </li>
    )
  }
  const part = lesson.clock && params.get('part') === 'clock' ? 'clock' : 'words'

  return (
    <div className="-mb-12 pt-4 sm:pt-8">
      <h1 className="sr-only">{t('lessons')}</h1>
      {lessons.length > 1 ? (
        <div className="flex items-center gap-2 sm:max-w-md">
          {step(lessons[position + 1], t('earlierLesson'), '‹')}
          <div className="relative min-w-0 grow">
            <select
              aria-label={t('lessonDate')}
              value={lesson.id}
              onChange={(event) => setParams({ lesson: event.target.value }, { replace: true })}
              className="h-12 w-full appearance-none rounded-md bg-white px-10 text-center font-extrabold [text-align-last:center] ring-2 ring-rule ring-inset"
            >
              {lessons.map((item) => (
                <option key={item.id} value={item.id}>
                  {dateOf(item)}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
          {step(lessons[position - 1], t('laterLesson'), '›')}
        </div>
      ) : (
        <p className="text-quiet">{dateOf(lesson)}</p>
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
      <h2 className={`mb-2 text-xl font-extrabold ${lessons.length > 1 || due.length > 0 ? 'mt-4' : ''}`}>{lesson.title[language]}</h2>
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
    </div>
  )
}

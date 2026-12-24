import { Link, useSearchParams } from 'react-router-dom'
import { days, lessonLink, type Lesson, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { arrowButton } from './LessonParts'
import { LessonStatus, type Status } from './LessonStatus'

// Written out, because browsers often have no Burmese month names.
const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  my: ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'],
}
const burmese = (number: number) => String(number).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)])

type Props = {
  day: string
  /** Missing until it has been downloaded. */
  lesson?: Lesson
  topics: Topic[]
  status: Status
  /** How many words are due for review. */
  dueCount: number
  onReview: () => void
}

/** One lesson with its rounds, and the way to the other lessons. */
export const LessonHome = ({ day, lesson, topics, status, dueCount, onReview }: Props) => {
  const { language, t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const position = days.indexOf(day)
  const part = lesson?.clock && params.get('part') === 'clock' ? 'clock' : 'words'

  const dateOf = (date: string) => {
    const [year, month, dayOfMonth] = date.split('-').map(Number)
    return language === 'my' ? `${burmese(year)} ${months.my[month - 1]} ${burmese(dayOfMonth)}` : `${dayOfMonth} ${months.en[month - 1]} ${year}`
  }

  const step = (target: string | undefined, label: string, sign: string) =>
    target ? (
      <Link to={lessonLink(target)} replace aria-label={label} className={arrowButton}>
        {sign}
      </Link>
    ) : (
      // Keeps the date in place at the first and last lesson.
      <span className="size-12 shrink-0" />
    )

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
      {dueCount > 0 && (
        <Link
          to={lessonLink(day, { review: '1' })}
          onClick={onReview}
          className="tile mt-3 flex items-center justify-between gap-3 bg-yellow px-4 pt-2 pb-4 sm:max-w-md"
        >
          <span>
            <span className="block font-extrabold">{t('reviewToday')}</span>
            <span className="block text-sm">{t('reviewHint')}</span>
          </span>
          <span className="shrink-0 text-2xl font-extrabold tabular-nums">{dueCount}</span>
        </Link>
      )}
      {lesson ? (
        <>
          <h2 className={`mb-2 text-xl font-extrabold ${days.length > 1 || dueCount > 0 ? 'mt-4' : ''}`}>{lesson.title[language]}</h2>
          {lesson.clock && (
            <nav className="mb-2 grid grid-cols-2 gap-2 sm:max-w-md">
              {(['words', 'clock'] as const).map((item) => (
                <Link
                  key={item}
                  to={lessonLink(day, item === 'clock' ? { part: item } : {})}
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
            {topics
              .filter(({ isClock }) => isClock === (part === 'clock'))
              .map(({ id, title, isClock }) => (
                <li key={id} className="flex">
                  <Link
                    to={lessonLink(day, { topic: id })}
                    className={`tile flex min-h-16 grow items-center px-3 pt-2 pb-3 leading-snug font-extrabold text-white in-lang-my:leading-[1.7] ${isClock ? 'bg-pink' : 'bg-blue'}`}
                  >
                    {title[language]}
                  </Link>
                </li>
              ))}
          </ul>
        </>
      ) : (
        <LessonStatus {...status} />
      )}
    </div>
  )
}

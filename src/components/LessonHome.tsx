import { Link, useSearchParams } from 'react-router-dom'
import { days, lessonLink, type Lesson, type Topic } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { ArrowIcon, CheckIcon, ChevronIcon } from './Icons'
import { LessonStatus, type Status } from './LessonStatus'
import { Phrases } from './Phrases'
import { Tabs } from './Tabs'

// Written out, because browsers often have no Burmese month names.
const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  my: ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'],
}

type Props = {
  day: string
  /** Missing until it has been downloaded. */
  lesson?: Lesson
  topics: Topic[]
  status: Status
  isLearned: (word: string) => boolean
  /** How many words are due for review. */
  dueCount: number
  onReview: () => void
}

/** One lesson with its rounds, and the way to the other lessons. */
export const LessonHome = ({ day, lesson, topics, status, isLearned, dueCount, onReview }: Props) => {
  const { language, t, digits } = useLanguage()
  const [params, setParams] = useSearchParams()
  const position = days.indexOf(day)
  const part = lesson?.clock && params.get('part') === 'clock' ? 'clock' : 'words'

  const dateOf = (date: string) => {
    const [year, month, dayOfMonth] = date.split('-').map(Number)
    return language === 'my' ? `${digits(year)} ${months.my[month - 1]} ${digits(dayOfMonth)}` : `${dayOfMonth} ${months.en[month - 1]} ${year}`
  }

  const stepButton = 'tile grid size-12 shrink-0 place-items-center pb-1'
  const step = (target: string | undefined, label: string, turn: string) =>
    target ? (
      <Link to={lessonLink(target)} replace aria-label={label} className={`${stepButton} bg-purple text-white`}>
        <ChevronIcon className={`size-6 ${turn}`} />
      </Link>
    ) : (
      <span aria-hidden="true" className={`${stepButton} bg-neutral-100 text-quiet/50 shadow-none`}>
        <ChevronIcon className={`size-6 ${turn}`} />
      </span>
    )

  return (
    <>
      <h1 className="sr-only">{t('lessons')}</h1>
      {days.length > 1 ? (
        <div className="flex items-center gap-2 sm:max-w-md">
          {step(days[position + 1], t('earlierLesson'), 'rotate-180')}
          <div className="relative min-w-0 grow">
            <select
              aria-label={t('lessonDate')}
              value={day}
              onChange={(event) => setParams({ lesson: event.target.value }, { replace: true })}
              className="h-12 w-full appearance-none rounded-md bg-white px-10 text-center font-extrabold [text-align-last:center] ring-2 ring-quiet ring-inset"
            >
              {days.map((item) => (
                <option key={item} value={item}>
                  {dateOf(item)}
                </option>
              ))}
            </select>
            <ChevronIcon className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 rotate-90" />
          </div>
          {step(days[position - 1], t('laterLesson'), '')}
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
          <span className="flex shrink-0 items-center gap-2 text-2xl font-extrabold tabular-nums">
            {digits(dueCount)} <ArrowIcon />
          </span>
        </Link>
      )}
      {lesson ? (
        <>
          <h2 className="mt-6 mb-3 text-lg font-extrabold">
            <Phrases text={lesson.title[language]} />
          </h2>
          {lesson.clock && (
            <div className="mb-3">
              <Tabs
                label={lesson.title[language]}
                selected={part}
                tabs={[
                  { id: 'words', label: t('vocabulary'), to: lessonLink(day) },
                  { id: 'clock', label: t('thaiClock'), to: lessonLink(day, { part: 'clock' }) },
                ]}
              />
            </div>
          )}
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {topics
              .filter(({ isClock }) => isClock === (part === 'clock'))
              .map(({ id, title, cards, isClock }) => (
                <li key={id} className="flex">
                  <Link
                    to={lessonLink(day, { topic: id })}
                    className={`tile flex min-h-14 grow items-center justify-between gap-3 px-4 pt-2 pb-3 leading-snug font-extrabold text-white in-lang-my:leading-[1.7] ${isClock ? 'bg-pink' : 'bg-blue'}`}
                  >
                    <span>
                      <Phrases text={title[language]} />
                    </span>
                    {cards.every(({ thai }) => isLearned(thai)) ? (
                      <span>
                        <CheckIcon />
                        <span className="sr-only">{t('learned')}</span>
                      </span>
                    ) : (
                      <span className="font-medium tabular-nums">{digits(cards.length)}</span>
                    )}
                  </Link>
                </li>
              ))}
          </ul>
        </>
      ) : (
        <LessonStatus {...status} />
      )}
    </>
  )
}

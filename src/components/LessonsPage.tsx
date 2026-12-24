import { Link, useSearchParams } from 'react-router-dom'
import { lessons, toneOf, type Lesson, type LessonWord, type Tone } from '../data/lessons'
import { useLanguage } from '../lib/language'

const tones: Tone[] = ['mid', 'low', 'falling', 'high', 'rising']
const toneColors: Record<Tone, string> = {
  mid: 'bg-tone-mid text-white',
  low: 'bg-tone-low text-white',
  falling: 'bg-tone-falling text-white',
  high: 'bg-tone-high text-ink',
  rising: 'bg-tone-rising text-white',
}

// Written out, because browsers often have no Burmese month names.
const months = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  my: ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ'],
}
const burmese = (number: number) => String(number).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)])

const Reading = ({ text, small = false }: { text: string; small?: boolean }) => (
  <span lang="th-Latn" className="flex flex-wrap items-center gap-1">
    {text.split(' ').map((syllable, index) =>
      syllable === '/' ? (
        <span key={index}>/</span>
      ) : (
        <span key={index} className={`rounded-md px-1.5 py-0.5 leading-normal ${small ? 'text-xs' : 'text-base'} ${toneColors[toneOf(syllable)]}`}>
          {syllable}
        </span>
      ),
    )}
  </span>
)

const Word = ({ word }: { word: LessonWord }) => {
  const { language, t } = useLanguage()
  return (
    <li className="grid items-baseline gap-x-6 gap-y-1 border-t border-rule py-4 sm:grid-cols-[minmax(9rem,1fr)_minmax(11rem,1fr)_1.6fr]">
      <span lang="th" className="font-thai text-3xl leading-[1.7] font-bold">
        {word.thai}
      </span>
      <Reading text={word.reading} />
      <div>
        <p className="text-lg">{word[language]}</p>
        {!word.sure && <p className="mt-1 inline-block rounded-md border-2 border-red px-2 text-sm">{t('notChecked')}</p>}
        {word.note && <p className="text-sm text-quiet">{word.note[language]}</p>}
      </div>
    </li>
  )
}

const Clock = ({ clock }: { clock: NonNullable<Lesson['clock']> }) => {
  const { language } = useLanguage()
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-extrabold">{clock.title[language]}</h2>
      <p className="mt-2 mb-5 max-w-prose">{clock.note[language]}</p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clock.parts.map((part) => (
          <section key={part.name.en}>
            <h3 className="rounded-md bg-ink px-4 py-2 font-extrabold text-white">{part.name[language]}</h3>
            <ul>
              {part.rows.map((row) => (
                <li key={row.time} className="flex items-center gap-3 border-b border-rule px-1 py-2">
                  <span className="w-14 shrink-0 font-extrabold tabular-nums">{row.time}</span>
                  <span>
                    <span lang="th" className="block font-thai text-xl leading-[1.7] font-bold">
                      {row.thai}
                    </span>
                    <Reading text={row.reading} small />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ul className="mt-6 space-y-4">
        {clock.tips.map((tip) => (
          <li key={tip.thai} className="grid items-baseline gap-x-4 sm:grid-cols-[12rem_1fr]">
            <span lang="th" className="font-thai text-xl leading-[1.7] font-bold">
              {tip.thai}
            </span>
            <span>{tip[language]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export const LessonsPage = () => {
  const { language, t } = useLanguage()
  const [params] = useSearchParams()
  const lesson = lessons.find(({ id }) => id === params.get('lesson')) ?? lessons[0]
  const dateOf = ({ date }: Lesson) => {
    const [year, month, day] = date.split('-').map(Number)
    return language === 'my' ? `${burmese(year)} ${months.my[month - 1]} ${burmese(day)}` : `${day} ${months.en[month - 1]} ${year}`
  }

  return (
    <div className="pt-8 sm:pt-10">
      {lessons.length > 1 && (
        <nav aria-label={t('lessons')} className="mb-10">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {lessons.map((item) => (
              <li key={item.id}>
                <Link
                  to={{ search: `?lesson=${item.id}` }}
                  replace
                  aria-current={item === lesson ? 'page' : undefined}
                  className={`tile block h-full px-4 pt-2 pb-4 ${item === lesson ? 'bg-yellow' : 'bg-white ring-2 ring-rule ring-inset'}`}
                >
                  <span className="block text-sm">{dateOf(item)}</span>
                  <span className="block font-extrabold">{item.title[language]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <p className="text-quiet">{dateOf(lesson)}</p>
      <h1 className="text-3xl font-extrabold text-balance sm:text-4xl sm:leading-[1.6]">{lesson.title[language]}</h1>
      <p className="mt-2 max-w-prose">{lesson.summary[language]}</p>
      <p className="mt-6 flex flex-wrap items-center gap-1.5 text-sm">
        <span className="mr-1">{t('toneColors')}</span>
        {tones.map((tone) => (
          <span key={tone} className={`rounded-md px-2 py-0.5 ${toneColors[tone]}`}>
            {t(`${tone}Tone`)}
          </span>
        ))}
      </p>
      {lesson.groups.map((group) => (
        <section key={group.title.en} className="mt-12">
          <h2 className="mb-3 text-2xl font-extrabold">{group.title[language]}</h2>
          <ul>
            {group.words.map((word) => (
              <Word key={word.thai} word={word} />
            ))}
          </ul>
        </section>
      ))}
      {lesson.clock && <Clock clock={lesson.clock} />}
    </div>
  )
}

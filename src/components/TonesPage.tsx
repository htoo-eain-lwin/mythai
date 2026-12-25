import { useSearchParams } from 'react-router-dom'
import { readingOf, toneAudio, tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './Icons'
import { PageTitle } from './PageTitle'
import { Phrases } from './Phrases'
import { Reading } from './Reading'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'
import { ToneCurve } from './ToneCurve'
import { ToneLetters } from './ToneLetters'

export const TonesPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params] = useSearchParams()
  const view = params.get('view') === 'letters' ? 'letters' : 'five'

  const playTone = (slug: string) => play(toneAudio(slug))
  const isPlaying = (slug: string) => playing === toneAudio(slug)

  const fiveTones = (
    <>
      <section aria-labelledby="five-tones">
        <h2 id="five-tones" className="section-title">
          <Phrases text={t('fiveTones')} />
        </h2>
        <p className="lead mt-1 mb-4">{t('tapToHear')}</p>
        <ul className="grid grid-cols-5 gap-1 sm:gap-2">
          {tones.map(({ tone, practice }, index) => {
            const active = isPlaying(practice.slug)
            return (
              <li key={tone} className="animate-pop" style={{ animationDelay: `${index * 0.06}s` }}>
                <button
                  type="button"
                  onClick={() => playTone(practice.slug)}
                  className={`tile flex w-full flex-col items-center px-0.5 pt-3 pb-3 text-center sm:px-3 sm:pt-5 sm:pb-6 ${toneColors[tone]} ${active ? '-translate-y-2' : ''}`}
                >
                  <span className="text-xs font-extrabold xs:text-sm sm:text-xl lg:text-2xl">{t(`${tone}Tone`)}</span>
                  <ToneCurve clip={practice} active={active} className="mt-2 w-full px-1.5 sm:px-3" />
                  <span className="sr-only">{t('play')} </span>
                  <span lang="th" className="font-thai text-3xl leading-[1.8] font-bold sm:text-6xl sm:leading-[1.8]">
                    {practice.thai}
                  </span>
                  <SpeakerIcon className="size-4 sm:size-5" />
                </button>
              </li>
            )
          })}
        </ul>
        <ul className="mt-6 grid gap-x-10 gap-y-2 text-sm text-quiet lg:grid-cols-3">
          <li>{t('fiveTonesIntro')}</li>
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>
      </section>
      <section aria-labelledby="five-words" className="mt-10">
        <h2 id="five-words" className="section-title">
          <Phrases text={t('fiveWords')} />
        </h2>
        <p className="lead mt-1 mb-4">
          <ThaiText text={t('fiveWordsIntro')} />
        </p>
        {/* On a wide screen each word stands below the card of its tone. */}
        <ul className="grid gap-2 lg:grid-cols-5">
          {tones.map(({ tone, word }) => (
            <li key={tone} className="flex">
              <button
                type="button"
                onClick={() => playTone(word.slug)}
                className={`tile flex w-full items-center gap-3 overflow-hidden pr-4 pb-1 text-left sm:gap-6 lg:flex-col lg:gap-1 lg:pr-0 lg:pb-5 lg:text-center ${isPlaying(word.slug) ? 'bg-ink text-white' : 'bg-rule'}`}
              >
                <span className={`flex w-20 shrink-0 flex-col items-center self-stretch p-2 text-xs font-extrabold xs:text-sm sm:w-28 lg:w-full lg:flex-row lg:justify-center lg:gap-3 lg:text-lg ${toneColors[tone]}`}>
                  {t(`${tone}Tone`)}
                  <ToneCurve clip={word} active={isPlaying(word.slug)} className="mt-1 w-12" />
                </span>
                <span className="sr-only">{t('play')} </span>
                <span lang="th" className="w-14 shrink-0 font-thai text-3xl leading-[1.8] font-bold sm:w-20 sm:text-4xl sm:leading-[1.8] lg:w-auto lg:text-5xl lg:leading-[1.8]">
                  {word.thai}
                </span>
                <span className="flex min-w-0 grow flex-col items-start py-2 lg:items-center lg:px-2">
                  <Reading text={readingOf(word)} />
                  <span className="text-lg">{word.meaning?.[language]}</span>
                </span>
                <SpeakerIcon className="size-5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  )

  return (
    <>
      <PageTitle label="tones" count={tones.length} />
      <div className="mt-4 mb-6">
        <Tabs
          label={t('tones')}
          selected={view}
          tabs={[
            { id: 'five', label: t('tabFive'), to: '/tones' },
            { id: 'letters', label: t('tabLetters'), to: '/tones?view=letters' },
          ]}
        />
      </div>
      {view === 'five' ? fiveTones : <ToneLetters play={play} playing={playing} />}
      <AudioError show={failed} />
    </>
  )
}

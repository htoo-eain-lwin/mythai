import { readingOf, toneAudio, tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { Phrases } from './Phrases'
import { ArrowIcon, SpeakerIcon } from './Icons'
import { ThaiText } from './ThaiText'
import { ToneCurve } from './ToneCurve'
import { ToneLetters } from './ToneLetters'
import { ToneRules } from './ToneRules'

const sections = { letterTones: 'tone-letters', toneRules: 'tone-rules' }

export const TonesPage = () => {
  const { language, t, digits } = useLanguage()
  const { play, playing, failed } = useAudio()

  /** The part after # keeps apart the places that play one clip, so only the one that was tapped lights up. */
  const audioIn = (place: string) => ({
    play: (slug: string) => play(`${toneAudio(slug)}#${place}`),
    isPlaying: (slug: string) => playing === `${toneAudio(slug)}#${place}`,
  })
  const { play: playTone, isPlaying } = audioIn('tones')

  return (
    <>
      <h1 className="page-title mb-4">
        {t('tones')} <span className="text-quiet tabular-nums">{digits(tones.length)}</span>
      </h1>
      {/* The page is long, so the parts further down can be reached from here. */}
      <ul className="mb-8 gap-x-8 sm:flex">
        {(['letterTones', 'toneRules'] as const).map((part) => (
          <li key={part}>
            <a href={`#${sections[part]}`} className="inline-flex min-h-11 items-center gap-2 font-extrabold text-purple underline decoration-2 underline-offset-4">
              {t(part)}
              <ArrowIcon className="size-4 rotate-90" />
            </a>
          </li>
        ))}
      </ul>
      <section aria-labelledby="five-tones" className="pb-14">
        <h2 id="five-tones" className="section-title">
          <Phrases text={t('fiveTones')} />
        </h2>
        <p className="mt-2 mb-6 max-w-prose text-quiet">{t('fiveTonesIntro')}</p>
        <ul className="grid grid-cols-5 gap-1 sm:gap-3">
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
        <ul className="mt-6 grid gap-x-10 gap-y-2 text-sm text-quiet sm:grid-cols-2">
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>

        <h3 className="mt-10 text-lg font-extrabold">
          <Phrases text={t('fiveWords')} />
        </h3>
        <p className="mt-2 mb-6 max-w-prose text-quiet">
          <ThaiText text={t('fiveWordsIntro')} />
        </p>
        <ul className="grid max-w-3xl gap-2">
          {tones.map(({ tone, word }) => (
            <li key={tone}>
              <button
                type="button"
                onClick={() => playTone(word.slug)}
                className={`tile flex w-full items-center gap-3 overflow-hidden pr-4 pb-1 text-left sm:gap-6 ${isPlaying(word.slug) ? 'bg-ink text-white' : 'bg-rule/50'}`}
              >
                <span className={`flex w-20 shrink-0 flex-col items-center self-stretch px-2 pt-2 pb-2 text-xs font-extrabold sm:w-28 sm:text-sm ${toneColors[tone]}`}>
                  {t(`${tone}Tone`)}
                  <ToneCurve clip={word} active={isPlaying(word.slug)} className="mt-1 w-12" />
                </span>
                <span className="sr-only">{t('play')} </span>
                <span lang="th" className="w-14 shrink-0 font-thai text-3xl leading-[1.8] font-bold sm:w-20 sm:text-4xl sm:leading-[1.8]">
                  {word.thai}
                </span>
                <span className="min-w-0 grow">
                  <span className="block font-extrabold">{word.meaning?.[language]}</span>
                  <span className="block opacity-80">{readingOf(word)}</span>
                </span>
                <SpeakerIcon className="size-5 shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <ToneLetters play={play} playing={playing} />
      <ToneRules {...audioIn('rules')} />
      <AudioError show={failed} />
    </>
  )
}

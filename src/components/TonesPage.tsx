import { tones, type ToneClip } from '../data/tones'
import type { Tone } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { toneColors } from '../lib/toneColors'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './SpeakerIcon'
import { ThaiText } from './ThaiText'
import { ToneCurve } from './ToneCurve'
import { ToneLetters } from './ToneLetters'
import { ToneRules } from './ToneRules'

/** The part after # keeps apart the places that play one clip, so only the one that was tapped lights up. */
const audioFor = (clip: ToneClip, place: string) => `audio/tones/${clip.slug}.mp3#${place}`

/** The marks the lessons put over a reading: khaa, khàa, khâa, kháa, khǎa. */
const toneAccents: Record<Tone, string> = { mid: '', low: '\u0300', falling: '\u0302', high: '\u0301', rising: '\u030C' }
const readingOf = ({ sound, tone }: ToneClip) => sound.replace('a', `a${toneAccents[tone]}`).normalize()

export const TonesPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()

  const audioIn = (place: string) => ({
    play: (clip: ToneClip) => play(audioFor(clip, place)),
    isPlaying: (clip: ToneClip) => playing === audioFor(clip, place),
  })
  const { play: playTone, isPlaying } = audioIn('tones')

  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="sr-only">{t('tones')}</h1>
      <section aria-labelledby="five-tones" className="pb-16">
        <h2 id="five-tones" className="text-3xl font-extrabold sm:text-4xl sm:leading-[1.5]">
          <Phrases text={t('fiveTones')} />
        </h2>
        <p className="mt-3 mb-8 max-w-prose text-quiet">{t('fiveTonesIntro')}</p>
        <ul className="grid grid-cols-5 gap-1 max-sm:-mx-2 sm:gap-3">
          {tones.map(({ tone, practice }, index) => {
            const active = isPlaying(practice)
            return (
              <li key={tone} className="animate-pop" style={{ animationDelay: `${index * 0.06}s` }}>
                <button
                  type="button"
                  onClick={() => playTone(practice)}
                  className={`tile flex w-full flex-col items-center px-0.5 pt-3 pb-3 text-center sm:px-3 sm:pt-5 sm:pb-6 ${toneColors[tone]} ${active ? '-translate-y-2' : ''}`}
                >
                  <span className="text-xs font-extrabold xs:text-sm sm:text-xl lg:text-2xl">{t(`${tone}Tone`)}</span>
                  <ToneCurve key={String(active)} clip={practice} active={active} className="mt-2 w-full px-1.5 sm:px-3" />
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
        <ul className="mt-6 grid gap-x-10 gap-y-3 text-sm sm:grid-cols-2">
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>

        <h3 className="mt-14 text-xl font-extrabold sm:text-2xl">
          <Phrases text={t('fiveWords')} />
        </h3>
        <p className="mt-3 mb-6 max-w-prose text-quiet">
          <ThaiText text={t('fiveWordsIntro')} />
        </p>
        <ul className="grid max-w-3xl gap-2">
          {tones.map(({ tone, word }) => (
            <li key={tone}>
              <button
                type="button"
                onClick={() => playTone(word)}
                className={`tile flex w-full items-center gap-3 overflow-hidden pr-4 pb-1 text-left sm:gap-6 ${isPlaying(word) ? 'bg-ink text-white' : 'bg-rule/50'}`}
              >
                <span className={`flex w-20 shrink-0 flex-col items-center self-stretch px-2 pt-2 pb-2 text-xs font-extrabold sm:w-28 sm:text-sm ${toneColors[tone]}`}>
                  {t(`${tone}Tone`)}
                  <ToneCurve key={String(isPlaying(word))} clip={word} active={isPlaying(word)} className="mt-1 w-12" />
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
    </div>
  )
}

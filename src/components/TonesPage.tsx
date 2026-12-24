import { tones, type ToneClip } from '../data/tones'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { ToneCurve } from './ToneCurve'
import { ToneDrill } from './ToneDrill'
import { ToneRules } from './ToneRules'

/** The part after # keeps apart the places that play one clip, so the drill does not light up its answer elsewhere. */
const audioFor = (clip: ToneClip, place: string) => `/audio/tones/${clip.slug}.mp3#${place}`

export const TonesPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()

  const audioIn = (place: string) => ({
    play: (clip: ToneClip) => play(audioFor(clip, place)),
    isPlaying: (clip: ToneClip) => playing === audioFor(clip, place),
  })
  const { play: playTone, isPlaying } = audioIn('tones')

  return (
    <>
      <h1 className="sr-only">{t('tones')}</h1>
      <section aria-labelledby="five-tones" className="pt-8 pb-6">
        <h2 id="five-tones" className="text-xl font-semibold">
          {t('fiveTones')}
        </h2>
        <p className="mt-2 mb-5 max-w-2xl text-neutral-600">{t('fiveTonesIntro')}</p>
        <ul className="grid grid-cols-5 divide-x divide-neutral-100 rounded-2xl border border-neutral-200 py-4">
          {tones.map(({ tone, practice, word }) => (
            <li key={tone} className="flex flex-col items-center gap-3 px-1 text-center sm:px-4">
              <h3 className="text-sm font-semibold sm:text-base">{t(`${tone}Tone`)}</h3>
              <ToneCurve
                key={playing}
                clip={isPlaying(word) ? word : practice}
                active={isPlaying(practice) || isPlaying(word)}
                className="w-full max-w-32"
              />
              <button
                type="button"
                onClick={() => playTone(practice)}
                className="group flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl py-2 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900"
              >
                <span className="sr-only">{t('play')} </span>
                <span lang="th" className="font-thai text-3xl leading-relaxed sm:text-4xl sm:leading-relaxed">
                  {practice.thai}
                </span>
                <SpeakerIcon active={isPlaying(practice)} />
              </button>
              <button
                type="button"
                onClick={() => playTone(word)}
                className="group flex w-full grow cursor-pointer flex-col items-center gap-1 rounded-xl py-2 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900"
              >
                <span className="sr-only">{t('play')} </span>
                <span lang="th" className="font-thai text-3xl leading-relaxed sm:text-4xl sm:leading-relaxed">
                  {word.thai}
                </span>
                <SpeakerIcon active={isPlaying(word)} />
                <span className="mt-1 text-xs text-neutral-600 sm:text-sm">{word.meaning?.[language]}</span>
              </button>
            </li>
          ))}
        </ul>
        <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm text-neutral-600 sm:grid-cols-2">
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>
      </section>
      <ToneRules {...audioIn('rules')} />
      <ToneDrill {...audioIn('drill')} />
      <AudioError show={failed} />
    </>
  )
}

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

  const syllable = (clip: ToneClip, meaning?: string) => (
    <button
      type="button"
      onClick={() => playTone(clip)}
      className={`flex w-full flex-col items-center border-t border-rule px-1 pt-2 pb-3 transition-colors ${meaning ? 'grow' : ''} ${isPlaying(clip) ? 'text-accent' : 'hover:bg-neutral-100'}`}
    >
      <span className="sr-only">{t('play')} </span>
      <span lang="th" className="font-thai text-3xl leading-[1.7] sm:text-5xl sm:leading-[1.7]">
        {clip.thai}
      </span>
      <SpeakerIcon className="size-3.5 opacity-60" />
      {meaning && <span className="mt-1 text-xs sm:text-sm">{meaning}</span>}
    </button>
  )

  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="sr-only">{t('tones')}</h1>
      <section aria-labelledby="five-tones" className="pb-14">
        <h2 id="five-tones" className="text-3xl font-semibold">
          {t('fiveTones')}
        </h2>
        <p className="mt-3 mb-8 max-w-prose text-quiet">{t('fiveTonesIntro')}</p>
        <ul className="grid grid-cols-5 border-t border-b border-t-ink border-b-rule">
          {tones.map(({ tone, practice, word }) => (
            <li key={tone} className="flex flex-col items-center border-l border-rule text-center first:border-l-transparent">
              <h3 className="py-3 text-sm font-semibold sm:text-base">{t(`${tone}Tone`)}</h3>
              <ToneCurve
                key={playing}
                clip={isPlaying(word) ? word : practice}
                active={isPlaying(practice) || isPlaying(word)}
                className="mb-4 w-full px-1.5 sm:px-4"
              />
              {syllable(practice)}
              {syllable(word, word.meaning?.[language])}
            </li>
          ))}
        </ul>
        <ul className="mt-5 grid gap-x-10 gap-y-3 text-sm text-quiet sm:grid-cols-2">
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>
      </section>
      <ToneRules {...audioIn('rules')} />
      <ToneDrill {...audioIn('drill')} />
      <AudioError show={failed} />
    </div>
  )
}

import { tones, type ToneClip } from '../data/tones'
import type { Tone } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './SpeakerIcon'
import { ToneCurve } from './ToneCurve'
import { ToneLetters } from './ToneLetters'
import { ToneRules } from './ToneRules'

/** On this page a colour always means a tone, never a letter class. */
const toneColors: Record<Tone, string> = {
  mid: 'bg-tone-mid text-white',
  low: 'bg-tone-low text-white',
  falling: 'bg-tone-falling text-white',
  high: 'bg-tone-high text-ink',
  rising: 'bg-tone-rising text-white',
}

/** The part after # keeps apart the places that play one clip, so only the one that was tapped lights up. */
const audioFor = (clip: ToneClip, place: string) => `audio/tones/${clip.slug}.mp3#${place}`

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
      className={`tile flex w-full flex-col items-center pt-1 pb-3 max-xs:row-span-2 max-xs:row-start-1 max-xs:h-full max-xs:justify-center focus-visible:-outline-offset-4 focus-visible:outline-current sm:px-2 ${meaning ? 'grow' : ''} ${isPlaying(clip) ? 'animate-pop bg-ink text-white' : 'bg-white text-ink'}`}
    >
      <span className="sr-only">{t('play')} </span>
      <span lang="th" className="font-thai text-3xl leading-[1.7] font-bold sm:text-5xl sm:leading-[1.7]">
        {clip.thai}
      </span>
      <SpeakerIcon className="size-4 sm:size-5" />
      {meaning && <span className="mt-1 text-xs font-medium sm:text-sm">{meaning}</span>}
    </button>
  )

  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="sr-only">{t('tones')}</h1>
      <section aria-labelledby="five-tones" className="pb-16">
        <h2 id="five-tones" className="text-3xl font-extrabold sm:text-4xl sm:leading-[1.5]">
          <Phrases text={t('fiveTones')} />
        </h2>
        <p className="mt-3 mb-8 max-w-prose text-quiet">{t('fiveTonesIntro')}</p>
        {/* Columns, except on the narrowest phones, where a word would not fit in a fifth of the screen. */}
        <ul className="grid gap-1 xs:-mx-2 xs:grid-cols-5 sm:mx-0 sm:gap-3">
          {tones.map(({ tone, practice, word }, index) => {
            const active = isPlaying(practice) || isPlaying(word)
            return (
              <li
                key={tone}
                className={`tile grid animate-pop grid-cols-[5rem_1fr_1fr] items-center gap-1 px-1 pt-1 pb-2 text-center xs:flex xs:flex-col xs:px-0.5 xs:pt-0 transition-[translate] sm:gap-2 sm:px-3 sm:pb-4 ${toneColors[tone]} ${active ? '-translate-y-2' : ''}`}
                style={{ animationDelay: `${index * 0.06}s` }}
              >
                <h3 className="text-sm font-extrabold max-xs:col-start-1 max-xs:row-start-1 xs:pt-3 sm:pt-5 sm:text-xl lg:text-2xl">{t(`${tone}Tone`)}</h3>
                <ToneCurve key={playing} clip={isPlaying(word) ? word : practice} active={active} className="mb-2 w-full px-1 max-xs:col-start-1 max-xs:row-start-2 sm:mb-4 sm:px-3" />
                {syllable(practice)}
                {syllable(word, word.meaning?.[language])}
              </li>
            )
          })}
        </ul>
        <ul className="mt-6 grid gap-x-10 gap-y-3 text-sm sm:grid-cols-2">
          <li>{t('midOrLow')}</li>
          <li>{t('highOrRising')}</li>
        </ul>
      </section>
      <ToneLetters play={play} playing={playing} toneColors={toneColors} />
      <ToneRules {...audioIn('rules')} toneColors={toneColors} />
      <AudioError show={failed} />
    </div>
  )
}

import type { Card } from '../data/lessons'
import { toneOf, tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import type { useAudio } from '../lib/useAudio'
import { SpeakerIcon } from './SpeakerIcon'

export type Sound = Pick<ReturnType<typeof useAudio>, 'play' | 'playing'>

/** The look of the buttons that go back, or to another lesson. */
export const arrowButton = 'tile grid size-12 shrink-0 place-items-center bg-purple pb-1 text-2xl font-extrabold text-white'

export const ToneKey = () => {
  const { t } = useLanguage()
  return (
    <p className="flex flex-wrap items-center gap-1 text-xs">
      <span className="mr-1">{t('toneColors')}</span>
      {tones.map(({ tone }) => (
        <span key={tone} className={`rounded-md px-1.5 py-0.5 ${toneColors[tone]}`}>
          {t(`${tone}Tone`)}
        </span>
      ))}
    </p>
  )
}

export const Reading = ({ text }: { text: string }) => (
  <span lang="th-Latn" className="flex flex-wrap items-center gap-1">
    {text.split(' ').map((syllable, index) =>
      syllable === '/' ? (
        <span key={index}>/</span>
      ) : (
        <span key={index} className={`rounded-md px-1.5 py-0.5 leading-normal ${toneColors[toneOf(syllable)]}`}>
          {syllable}
        </span>
      ),
    )}
  </span>
)

export const Speaker = ({ card, sound }: { card: Card; sound: Sound }) => {
  const { t } = useLanguage()
  const { audio } = card
  if (!audio) return null
  return (
    <button
      type="button"
      aria-label={`${t('play')} ${card.thai}`}
      onClick={() => sound.play(audio)}
      className={`tile grid size-11 shrink-0 place-items-center pb-1 ${sound.playing === audio ? 'animate-pop bg-yellow text-ink' : 'bg-purple text-white'}`}
    >
      <SpeakerIcon className="size-5" />
    </button>
  )
}

export const Meaning = ({ card, large = false }: { card: Card; large?: boolean }) => {
  const { language } = useLanguage()
  return (
    <div>
      <p className={large ? 'text-2xl font-extrabold text-balance' : 'text-lg'}>{card.meaning[language]}</p>
      {card.note && <p className="mt-1 text-sm text-quiet">{card.note[language]}</p>}
    </div>
  )
}

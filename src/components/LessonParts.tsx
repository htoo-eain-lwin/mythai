import type { ReactNode } from 'react'
import type { Card } from '../data/lessons'
import { toneOf, tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import type { useAudio } from '../lib/useAudio'
import { SpeakerIcon } from './Icons'
import { ThaiText } from './ThaiText'

export type Sound = Pick<ReturnType<typeof useAudio>, 'play' | 'playing' | 'failed'>

/** What to do next. On a phone it is always at the bottom of the screen, within reach of the thumb. */
export const NextBar = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-(--tabs) z-10 -mx-4 mt-auto grid gap-2 bg-white px-4 pt-2 pb-4 shadow-[0_-0.5rem_0.5rem_white,0_2px_white] sm:mx-0 sm:mt-0 sm:px-0">{children}</div>
)

export const ToneKey = () => {
  const { t } = useLanguage()
  return (
    <ul aria-label={t('toneColors')} className="grid grid-cols-5 gap-1 text-center text-xs">
      {tones.map(({ tone }) => (
        <li key={tone} className={`rounded-md py-0.5 ${toneColors[tone]}`}>
          {t(`${tone}Tone`)}
        </li>
      ))}
    </ul>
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

/** Nameless when the label must not give the word away. */
export const Speaker = ({ card, sound, isNameless = false }: { card: Card; sound: Sound; isNameless?: boolean }) => {
  const { t } = useLanguage()
  const { audio } = card
  if (!audio) return null
  return (
    <button
      type="button"
      aria-label={isNameless ? t('play') : `${t('play')} ${card.thai}`}
      onClick={() => sound.play(audio)}
      className={`tile grid size-11 shrink-0 place-items-center pb-1 ${sound.playing === audio ? 'animate-pop bg-yellow text-ink' : 'bg-rule text-ink'}`}
    >
      <SpeakerIcon className="size-5" />
    </button>
  )
}

const Meaning = ({ card }: { card: Card }) => {
  const { language } = useLanguage()
  return (
    <div>
      <p className="text-lg">
        <ThaiText text={card.meaning[language]} />
      </p>
      {card.note && (
        <p className="mt-1 text-sm text-quiet">
          <ThaiText text={card.note[language]} />
        </p>
      )}
    </div>
  )
}

export const WordList = ({ cards, sound }: { cards: Card[]; sound: Sound }) => (
  <ul>
    {cards.map((card) => (
      <li key={card.thai} className="flex items-start gap-3 border-b border-rule py-3">
        <Speaker card={card} sound={sound} />
        <div className="grid grow gap-x-4 sm:grid-cols-2">
          <div>
            <p lang="th" className="font-thai text-2xl leading-[1.7] font-bold">
              {card.thai}
            </p>
            {card.reading && <Reading text={card.reading} />}
          </div>
          <Meaning card={card} />
        </div>
        {/* Nameless, because the meaning is right beside it. */}
        {card.image && <img src={import.meta.env.BASE_URL + card.image} alt="" width={240} height={240} loading="lazy" className="size-20 shrink-0 sm:size-28" />}
      </li>
    ))}
  </ul>
)

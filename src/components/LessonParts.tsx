import type { ReactNode } from 'react'
import type { Card } from '../data/lessons'
import { tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import type { useAudio } from '../lib/useAudio'
import { Reading } from './Reading'
import { SpeakerButton } from './SpeakerButton'
import { ThaiText } from './ThaiText'

export type Sound = Pick<ReturnType<typeof useAudio>, 'play' | 'playing' | 'failed'>

/** What to do next. On a phone it is always at the bottom of the screen, within reach of the thumb. */
export const NextBar = ({ children }: { children: ReactNode }) => (
  <div className="sticky bottom-(--tabs) z-10 -mx-4 mt-auto grid gap-2 bg-white px-4 pt-2 pb-4 shadow-[0_-0.5rem_0.5rem_white,0_2px_white] sm:static sm:mx-0 sm:mt-0 sm:px-0 sm:shadow-none">{children}</div>
)

export const ToneKey = () => {
  const { t } = useLanguage()
  return (
    <ul aria-label={t('toneColors')} className="grid grid-cols-5 gap-1 text-center text-xs font-extrabold xs:text-sm sm:flex">
      {tones.map(({ tone }) => (
        <li key={tone} className={`rounded-md py-1 sm:px-3 ${toneColors[tone]}`}>
          {t(`${tone}Tone`)}
        </li>
      ))}
    </ul>
  )
}

/** Nameless when the label must not give the word away. */
export const Speaker = ({ card: { audio, thai }, sound, isNameless = false }: { card: Card; sound: Sound; isNameless?: boolean }) =>
  audio && <SpeakerButton name={isNameless ? undefined : thai} isPlaying={sound.playing === audio} onPlay={() => sound.play(audio)} />

const Meaning = ({ card }: { card: Card }) => {
  const { language } = useLanguage()
  return (
    <div>
      <p className="text-lg">
        <ThaiText text={card.meaning[language]} />
      </p>
      {card.note && (
        <p className="note mt-1">
          <ThaiText text={card.note[language]} />
        </p>
      )}
    </div>
  )
}

export const WordList = ({ cards, sound }: { cards: Card[]; sound: Sound }) => (
  <ul className="gap-x-10 lg:grid lg:grid-cols-2">
    {cards.map((card) => (
      <li key={card.thai} className="flex items-start gap-3 border-b border-rule py-3">
        <Speaker card={card} sound={sound} />
        <div className="grid grow items-baseline gap-x-4 sm:max-lg:grid-cols-2">
          <div>
            <p lang="th" className="font-thai text-2xl leading-[1.7] font-bold">
              {card.thai}
            </p>
            {card.reading && <Reading text={card.reading} />}
          </div>
          <Meaning card={card} />
        </div>
        {/* Nameless, because the meaning is right beside it. */}
        {card.image && <img src={import.meta.env.BASE_URL + card.image} alt="" width={240} height={240} loading="lazy" className="size-20 shrink-0 sm:size-24" />}
      </li>
    ))}
  </ul>
)

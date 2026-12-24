import { useEffect, useState, type ReactNode } from 'react'
import type { Card } from '../data/lessons'
import { useLanguage } from '../lib/language'
import { Meaning, Reading, Speaker, type Sound } from './LessonParts'

type Props = {
  cards: Card[]
  sound: Sound
  meaningFirst: boolean
  onAnswer: (word: string, known: boolean) => void
  /** Shown when every card is known: where to go next. */
  children: ReactNode
}

/** One word at a time, all on one screen. A word marked "Again" returns a few cards later, until it is known. */
export const Flashcards = ({ cards, sound, meaningFirst, onAnswer, children }: Props) => {
  const { t } = useLanguage()
  const [queue, setQueue] = useState(cards)
  const [open, setOpen] = useState(false)
  const [missed, setMissed] = useState<string[]>([])
  const card = queue.at(0)
  const { play } = sound

  const audio = card?.audio
  const thaiShown = open || !meaningFirst
  useEffect(() => {
    // Browsers block sound until the page has been tapped, for example when it is opened from a link.
    if (audio && thaiShown && navigator.userActivation?.hasBeenActive !== false) void play(audio)
  }, [audio, thaiShown, play])

  if (!card) {
    return (
      <div className="flex grow flex-col items-center justify-center gap-4 text-center">
        <h2 className="text-3xl font-extrabold">{t('wellDone')}</h2>
        <p className="max-w-sm">{t('comesBack')}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setQueue(cards)
              setMissed([])
            }}
            className="tile bg-white px-5 pt-3 pb-4 font-extrabold ring-2 ring-rule ring-inset"
          >
            {t('oneMoreTime')}
          </button>
          {children}
        </div>
      </div>
    )
  }

  const respond = (known: boolean) => {
    // A word that was missed in this round starts over: knowing it a minute later is not remembering it.
    if (!missed.includes(card.thai)) onAnswer(card.thai, known)
    else if (known) onAnswer(card.thai, true)
    if (!known) setMissed([...missed, card.thai])
    const rest = queue.slice(1)
    setQueue(known ? rest : rest.toSpliced(3, 0, card))
    setOpen(false)
  }

  const thai = (
    <div className="flex flex-col items-center gap-1">
      <p lang="th" className="font-thai text-4xl leading-[1.7] font-bold xs:text-5xl xs:leading-[1.6] sm:text-6xl sm:leading-[1.7]">
        {card.thai}
      </p>
      <div className="flex items-center gap-3">
        <Speaker card={card} sound={sound} />
        {card.reading && <Reading text={card.reading} />}
      </div>
    </div>
  )
  const meaning = <Meaning card={card} large />
  const done = cards.length - queue.length

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="h-2 grow overflow-hidden rounded-full bg-rule">
          <div className="h-full bg-purple transition-[width]" style={{ width: `${(done / cards.length) * 100}%` }} />
        </div>
        <span className="text-sm font-extrabold tabular-nums">
          {done}/{cards.length}
        </span>
      </div>
      <div className="flex grow flex-col rounded-md text-center ring-2 ring-rule ring-inset">
        <div className="flex flex-1 items-center justify-center px-4 py-2">{meaningFirst ? meaning : thai}</div>
        <div aria-live="polite" className="flex flex-1 items-center justify-center border-t-2 border-rule px-4 py-2">
          {open && (meaningFirst ? thai : meaning)}
        </div>
      </div>
      {open ? (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => respond(false)} className="tile bg-red px-2 pt-4 pb-5 font-extrabold text-white">
            {t('again')}
          </button>
          <button type="button" onClick={() => respond(true)} className="tile bg-blue px-2 pt-4 pb-5 font-extrabold text-white">
            {t('knowIt')}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="tile bg-yellow px-2 pt-4 pb-5 font-extrabold">
          {t(meaningFirst ? 'showThai' : 'showMeaning')}
        </button>
      )}
    </>
  )
}

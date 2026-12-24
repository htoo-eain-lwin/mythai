import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { consonants, type Consonant, type ConsonantClass } from '../data/consonants'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'

const classes: ConsonantClass[] = ['middle', 'high', 'low']
const inClass = (id: ConsonantClass) => consonants.filter((consonant) => consonant.class === id)
/** The order on the page, which is also the order of the previous and next buttons. */
const ordered = classes.flatMap(inClass)
const audioFor = ({ slug }: Consonant) => `/audio/consonants/${slug}.mp3`

export const ConsonantsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params] = useSearchParams()
  const requested = classes.find((id) => id === params.get('class'))
  const [selected, setSelected] = useState(() => (requested ? inClass(requested)[0] : ordered[0]))

  // The tones page links straight to one class.
  useEffect(() => {
    if (requested) document.getElementById(`class-${requested}`)?.scrollIntoView()
  }, [requested])

  const choose = (consonant: Consonant) => {
    setSelected(consonant)
    play(audioFor(consonant))
  }
  const step = (by: number) => choose(ordered[(ordered.indexOf(selected) + by + ordered.length) % ordered.length])
  const isPlaying = playing === audioFor(selected)

  const stepButton = (by: number, label: 'previousLetter' | 'nextLetter') => (
    <button type="button" aria-label={t(label)} onClick={() => step(by)} className="grid size-12 shrink-0 place-items-center border border-ink transition-colors hover:bg-ink hover:text-white">
      <svg viewBox="0 0 24 24" className={`size-5 ${by < 0 ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </button>
  )

  return (
    <div className="gap-10 pt-8 sm:grid sm:grid-cols-[minmax(0,1fr)_15rem] sm:pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
      <div>
        <h1 className="mb-8 text-3xl font-semibold">
          {t('consonants')} <span className="font-normal text-quiet tabular-nums">{consonants.length}</span>
        </h1>
        {classes.map((id) => (
          <section key={id} id={`class-${id}`} aria-labelledby={`class-${id}-name`} className="mb-10">
            <h2 id={`class-${id}-name`} className="flex justify-between gap-4 border-b border-ink pb-2 font-semibold">
              {t(`${id}Class`)} <span className="font-normal text-quiet tabular-nums">{inClass(id).length}</span>
            </h2>
            <ul className="grid grid-cols-4 border-l border-rule min-[26rem]:grid-cols-5 sm:grid-cols-4 lg:grid-cols-6">
              {inClass(id).map((consonant) => (
                <li key={consonant.letter} className="border-r border-b border-rule">
                  <button
                    type="button"
                    lang="th"
                    aria-pressed={consonant === selected}
                    onClick={() => choose(consonant)}
                    className="flex size-full flex-col items-center gap-1 px-1 pt-3 pb-3 font-thai transition-colors hover:bg-neutral-100 focus-visible:relative aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    <span className="text-4xl leading-[1.45]">{consonant.letter}</span>
                    <span className="text-sm leading-normal opacity-70">{consonant.word}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="max-w-prose text-sm text-quiet">{t('vowelHint')}</p>
      </div>

      {/* Beside the chart on a wide screen; on a phone, a bar that stays at the bottom while the chart scrolls. */}
      <aside aria-live="polite" className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center gap-4 border-t border-ink bg-white px-4 py-3 sm:top-26 sm:bottom-auto sm:mx-0 sm:mt-0 sm:block sm:self-start sm:border-0 sm:p-0">
        <p
          lang="th"
          className={`w-16 shrink-0 text-center font-thai text-6xl leading-[1.4] font-light transition-colors sm:w-auto sm:border-y sm:border-t-ink sm:border-b-rule sm:py-6 sm:text-[9rem] lg:py-8 lg:text-[14rem] ${isPlaying ? 'text-accent' : ''}`}
        >
          {selected.letter}
        </p>
        <div className="min-w-0 grow sm:py-5">
          <p lang="th" className="font-thai text-xl leading-relaxed sm:text-3xl sm:leading-relaxed">
            {selected.spoken}
          </p>
          <p className="truncate font-semibold sm:mt-2 sm:text-lg sm:whitespace-normal">{selected.meaning[language]}</p>
          <p className="text-sm text-quiet">{selected.pronunciation[language]}</p>
        </div>
        <div className="flex shrink-0 sm:gap-2">
          <button
            type="button"
            aria-label={`${t('play')} ${selected.spoken}`}
            onClick={() => play(audioFor(selected))}
            className="flex h-12 min-w-12 grow items-center justify-center gap-3 bg-ink px-3 text-sm font-semibold text-white transition-colors hover:bg-accent"
          >
            <SpeakerIcon className="size-5" />
            <span className="hidden lg:inline">{t('listen')}</span>
          </button>
          <span className="hidden gap-2 sm:flex">
            {stepButton(-1, 'previousLetter')}
            {stepButton(1, 'nextLetter')}
          </span>
        </div>
      </aside>
      <AudioError show={failed} />
    </div>
  )
}

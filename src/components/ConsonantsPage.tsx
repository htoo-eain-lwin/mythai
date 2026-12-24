import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { audioFor, classes, consonants, inClass, ordered, type Consonant, type ConsonantClass } from '../data/consonants'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { PencilIcon } from './PencilIcon'
import { SpeakerIcon } from './SpeakerIcon'

const colors: Record<ConsonantClass, { block: string; name: string }> = {
  middle: { block: 'bg-middle text-white', name: 'text-middle' },
  high: { block: 'bg-high text-white', name: 'text-high' },
  low: { block: 'bg-low text-white', name: 'text-low' },
}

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
    <button type="button" aria-label={t(label)} onClick={() => step(by)} className="tile grid h-14 w-12 shrink-0 place-items-center bg-black/30 pb-1 focus-visible:outline-white">
      <svg viewBox="0 0 24 24" className={`size-6 ${by < 0 ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </button>
  )

  return (
    <div className="gap-6 pt-8 sm:grid sm:grid-cols-[minmax(0,1fr)_15rem] sm:pt-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-10">
      <div>
        <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl sm:leading-[1.6]">
          {t('consonants')} <span className="text-quiet tabular-nums">{consonants.length}</span>
        </h1>
        {classes.map((id) => (
          <section key={id} id={`class-${id}`} aria-labelledby={`class-${id}-name`} className="mb-10">
            <h2 id={`class-${id}-name`} className={`mb-3 flex items-center justify-between gap-4 text-2xl font-extrabold ${colors[id].name}`}>
              {t(id)} <span className="tabular-nums">{inClass(id).length}</span>
            </h2>
            <p className="-mt-2 mb-3 text-sm text-quiet">{t(`${id}Book`)}</p>
            <ul className="grid grid-cols-4 gap-2 min-[26rem]:grid-cols-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
              {inClass(id).map((consonant, index) => (
                <li key={consonant.letter} className="animate-pop" style={{ animationDelay: `${index * 15}ms` }}>
                  <button
                    type="button"
                    lang="th"
                    aria-pressed={consonant === selected}
                    onClick={() => choose(consonant)}
                    className={`tile flex size-full flex-col items-center px-1 pb-3 font-thai hover:scale-105 ${consonant === selected ? 'animate-pop bg-yellow text-ink' : colors[id].block}`}
                  >
                    <span className="text-[2.75rem] leading-[1.7] font-bold">{consonant.letter}</span>
                    <span className="text-sm leading-relaxed font-medium">{consonant.word}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="max-w-prose text-sm text-quiet">{t('vowelHint')}</p>
      </div>

      {/* Beside the chart on a wide screen; on a phone, a bar that stays at the bottom while the chart scrolls. */}
      <aside
        aria-live="polite"
        className={`tile sticky bottom-0 z-10 -mx-4 mt-6 flex items-center gap-3 px-4 pt-2 pb-4 max-sm:-mb-20 max-sm:rounded-none max-sm:border-t-4 max-sm:border-white sm:top-22 sm:bottom-auto sm:mx-0 sm:mt-0 sm:block sm:self-start sm:p-4 sm:pb-6 lg:p-6 lg:pb-8 ${colors[selected.class].block}`}
      >
        {/* The margins make room for the tails of ฎ ฏ ฐ, which hang below the line. */}
        <div className="relative w-18 shrink-0 sm:-mt-5 sm:mb-6 sm:w-auto lg:-mt-10 lg:mb-9">
          {isPlaying && (
            <span aria-hidden="true" className="absolute inset-x-0 top-1/4 bottom-0 grid place-items-center">
              <span className="size-9 rounded-full bg-white/25 motion-safe:animate-ping sm:size-28 lg:size-40" />
            </span>
          )}
          <p key={selected.letter} lang="th" className={`relative text-center font-thai text-6xl leading-[1.4] font-bold sm:text-[9rem] lg:text-[17rem] ${isPlaying ? 'animate-pop' : ''}`}>
            {selected.letter}
          </p>
        </div>
        <div className="min-w-0 grow sm:pb-5 sm:text-center">
          <p lang="th" className="font-thai text-xl leading-relaxed font-bold sm:text-4xl sm:leading-relaxed">
            {selected.spoken}
          </p>
          <p className="truncate font-extrabold sm:mt-1 sm:text-xl sm:leading-[1.8] sm:whitespace-normal">{selected.meaning[language]}</p>
          <p className="text-sm font-medium">{selected.pronunciation[language]}</p>
        </div>
        <div className="flex shrink-0 gap-2 sm:flex-wrap">
          <button
            type="button"
            aria-label={`${t('play')} ${selected.spoken}`}
            onClick={() => play(audioFor(selected))}
            className={`tile flex h-14 min-w-14 grow items-center justify-center gap-3 px-3 pb-1 font-extrabold text-ink focus-visible:outline-white ${isPlaying ? 'bg-yellow' : 'bg-white'}`}
          >
            <SpeakerIcon className="size-6" />
            <span className="hidden lg:inline">{t('listen')}</span>
          </button>
          <span className="hidden gap-2 sm:flex">
            {stepButton(-1, 'previousLetter')}
            {stepButton(1, 'nextLetter')}
          </span>
          {/* The narrowest phones have no room for it beside the word; there the Write tab leads to the letter. */}
          <Link
            to={{ pathname: '/write', search: `?letter=${selected.slug}` }}
            aria-label={`${t('writeThis')} ${selected.letter}`}
            className="tile hidden h-14 min-w-14 items-center justify-center gap-2 bg-black/30 px-3 pb-1 font-extrabold focus-visible:outline-white xs:flex sm:w-full"
          >
            <PencilIcon className="size-6" />
            <span className="hidden sm:inline">{t('writeThis')}</span>
          </Link>
        </div>
      </aside>
      <AudioError show={failed} />
    </div>
  )
}

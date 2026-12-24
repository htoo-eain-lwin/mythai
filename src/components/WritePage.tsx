import { useLayoutEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { classes, consonants, inClass, letterAudio, ordered, type Consonant } from '../data/consonants'
import { classColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { useWritten } from '../lib/written'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { MemoryStep, TraceStep, WatchStep } from './WriteSteps'

const steps = [
  { id: 'watch', label: 'stepWatch' },
  { id: 'trace', label: 'stepTrace' },
  { id: 'write', label: 'stepWrite' },
] as const
type Step = (typeof steps)[number]['id']
type Practice = { letter: Consonant; step: Step; isChecked: boolean }
const startOf = (letter: Consonant): Practice => ({ letter, step: 'watch', isChecked: false })

/** On a phone the first row of the header scrolls out of view, which leaves room for the square and its buttons. */
const scrollToStart = () => {
  window.scrollTo({ top: window.matchMedia('(width < 40rem)').matches ? 48 : 0 })
}

const WritePage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const { written, addWritten } = useWritten()
  const [params, setParams] = useSearchParams()
  const letter = ordered.find(({ slug }) => slug === params.get('letter')) ?? ordered[0]
  /** Where the learner is with a letter. `isChecked` is about writing it from memory: until then the page does not show it. */
  const [practice, setPractice] = useState(() => startOf(letter))
  // Another letter, also one from a link, starts at the first step.
  const { step, isChecked } = practice.letter === letter ? practice : startOf(letter)

  useLayoutEffect(scrollToStart, [letter])

  const color = classColors[letter.class]
  const sayLetter = () => void play(letterAudio(letter))
  const isHidden = step === 'write' && !isChecked

  const goTo = (next: Step) => {
    if (next !== step) setPractice({ letter, step: next, isChecked: false })
  }
  const setIsChecked = (checked: boolean) => setPractice({ letter, step, isChecked: checked })
  const choose = (next: Consonant) => {
    setParams({ letter: next.slug }, { replace: true })
    setPractice(startOf(next))
    void play(letterAudio(next))
    scrollToStart()
  }

  return (
    <div className="gap-10 pt-3 sm:pt-8 md:grid md:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-14">
      <h1 className="sr-only">{t('howToWrite')}</h1>
      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-2 md:sticky md:top-20 md:self-start">
        <div className="flex items-center gap-3">
          <p lang="th" className={`w-14 shrink-0 text-center font-thai text-5xl leading-[1.5] font-bold ${color.text}`}>
            {isHidden ? '?' : letter.letter}
          </p>
          <div className="min-w-0 grow leading-tight">
            <p className="truncate font-extrabold">{letter.pronunciation[language]}</p>
            <p className="truncate text-sm text-quiet">
              {!isHidden && (
                <span lang="th" className="font-thai">
                  {letter.word}{' '}
                </span>
              )}
              {letter.meaning[language]}
            </p>
          </div>
          <button
            type="button"
            aria-label={isHidden ? t('play') : `${t('play')} ${letter.spoken}`}
            onClick={sayLetter}
            className={`tile grid h-12 w-14 shrink-0 place-items-center pb-1 ${playing === letterAudio(letter) ? 'bg-yellow text-ink' : color.block}`}
          >
            <SpeakerIcon className="size-6" />
          </button>
        </div>
        <div role="group" aria-label={t('steps')} className="grid grid-cols-3 gap-1.5">
          {steps.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === step} onClick={() => goTo(id)} className={`tile min-w-0 px-1 pt-2 pb-3 text-xs font-extrabold xs:text-sm ${id === step ? color.block : 'bg-rule text-ink'}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className={`flex flex-col gap-2 ${color.text} [&>p]:text-ink`}>
          {step === 'watch' && <WatchStep key={letter.slug} letter={letter.letter} onNext={() => goTo('trace')} />}
          {step === 'trace' && <TraceStep key={letter.slug} letter={letter.letter} onNext={() => goTo('write')} onDone={sayLetter} />}
          {step === 'write' && (
            <MemoryStep
              key={letter.slug}
              letter={letter.letter}
              onNext={() => choose(ordered[(ordered.indexOf(letter) + 1) % ordered.length])}
              onRetry={() => setIsChecked(false)}
              onVerdict={(isRight) => {
                setIsChecked(true)
                if (isRight) addWritten(letter.slug)
                sayLetter()
              }}
            />
          )}
        </div>
      </div>

      <section aria-labelledby="letters" className="pt-8 md:pt-0">
        <h2 id="letters" className="text-xl font-extrabold">
          {t('letters')}
        </h2>
        <p className="mb-3 text-sm text-quiet">
          {t('written')}: <span className="tabular-nums">{ordered.filter(({ slug }) => written.includes(slug)).length}</span> / {consonants.length}
        </p>
        {classes.map((id) => (
          <ul key={id} aria-label={t(id)} className="mb-5 grid grid-cols-6 gap-1.5 min-[26rem]:grid-cols-8 md:grid-cols-6 lg:grid-cols-9">
            {inClass(id).map((consonant) => {
              const isWritten = written.includes(consonant.slug)
              return (
                <li key={consonant.slug} className="relative">
                  <button
                    type="button"
                    lang="th"
                    aria-current={consonant === letter || undefined}
                    onClick={() => choose(consonant)}
                    className={`tile w-full pb-1 font-thai text-2xl leading-[1.9] font-bold ${consonant === letter ? 'bg-yellow text-ink' : classColors[id].block}`}
                  >
                    {consonant.letter}
                    {isWritten && <span className="sr-only"> ({t('written')})</span>}
                  </button>
                  {isWritten && (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute -top-1 -right-1 size-5 rounded-full bg-white p-0.5 text-ink ring-2 ring-ink" fill="none" stroke="currentColor" strokeWidth="4">
                      <path d="M4 13l5 5L20 6" />
                    </svg>
                  )}
                </li>
              )
            })}
          </ul>
        ))}
      </section>
      <AudioError show={failed} />
    </div>
  )
}

export default WritePage

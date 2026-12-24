import { useLayoutEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { classes, consonants, inClass, letterAudio, ordered, type Consonant } from '../data/consonants'
import { classColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { useWritten } from '../lib/written'
import { AudioError } from './AudioError'
import { CheckIcon, SpeakerIcon } from './Icons'
import { Tabs } from './Tabs'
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

/** The button that was pressed may be gone, so the keyboard goes on from the step it led to. */
const focusTab = (step: Step) => document.getElementById(`tab-${step}`)?.focus({ preventScroll: true })

const WritePage = () => {
  const { language, t, digits } = useLanguage()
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
    if (next === step) return
    setPractice({ letter, step: next, isChecked: false })
    focusTab(next)
  }
  const setIsChecked = (checked: boolean) => setPractice({ letter, step, isChecked: checked })
  const choose = (next: Consonant) => {
    setParams({ letter: next.slug }, { replace: true })
    setPractice(startOf(next))
    void play(letterAudio(next))
    scrollToStart()
  }

  return (
    <div className="gap-14 lg:grid lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
      <h1 className="sr-only">{t('howToWrite')}</h1>
      <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-2 lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center gap-3">
          <p lang="th" className={`w-14 shrink-0 text-center font-thai text-5xl leading-[1.5] font-bold ${color.text}`}>
            {isHidden ? '?' : letter.letter}
          </p>
          <div className="min-w-0 grow leading-tight">
            <p className="truncate font-extrabold">{letter.pronunciation[language]}</p>
            <p className="text-sm text-quiet">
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
        <Tabs label={t('steps')} selected={step} onSelect={goTo} tabs={steps.map(({ id, label }) => ({ id, label: t(label) }))} />
        <div className={`flex flex-col gap-2 ${color.text} [&>p]:text-ink`}>
          {step === 'watch' && <WatchStep key={letter.slug} letter={letter.letter} onNext={() => goTo('trace')} />}
          {step === 'trace' && <TraceStep key={letter.slug} letter={letter.letter} onNext={() => goTo('write')} onDone={sayLetter} />}
          {step === 'write' && (
            <MemoryStep
              key={letter.slug}
              letter={letter.letter}
              onNext={() => {
                choose(ordered[(ordered.indexOf(letter) + 1) % ordered.length])
                focusTab('watch')
              }}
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

      <section aria-labelledby="letters" className="pt-8 lg:pt-0">
        <h2 id="letters" className="section-title">
          {t('letters')}
        </h2>
        <p className="mt-1 mb-3 text-sm text-quiet">
          {t('written')}: <span className="tabular-nums">
            {digits(ordered.filter(({ slug }) => written.includes(slug)).length)} / {digits(consonants.length)}
          </span>
        </p>
        {classes.map((id) => (
          <ul key={id} aria-label={t(id)} className="mb-5 grid grid-cols-6 gap-1.5 min-[26rem]:grid-cols-8 lg:grid-cols-9">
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
                    <span className="pointer-events-none absolute -top-1 -right-1 rounded-full bg-white p-0.5 text-ink ring-2 ring-ink">
                      <CheckIcon className="size-4" />
                    </span>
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

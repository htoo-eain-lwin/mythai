import { useLayoutEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { classes, inClass, letterAudio, ordered, type Consonant } from '../data/consonants'
import { classColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { ArrowIcon, SpeakerIcon } from './Icons'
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

/** On a small phone the header scrolls out of view, which leaves room for the square and its buttons. */
const scrollToStart = () => {
  window.scrollTo({ top: window.matchMedia('(width < 40rem) and (height < 40rem)').matches ? 48 : 0 })
}

/** The button that was pressed may be gone, so the keyboard goes on from the step it led to. */
const focusTab = (step: Step) => document.getElementById(`tab-${step}`)?.focus({ preventScroll: true })

const WritePage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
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
  const nextLetter = ordered[(ordered.indexOf(letter) + 1) % ordered.length]

  return (
    <div className="gap-10 lg:grid lg:grid-cols-[var(--square)_minmax(0,1fr)]">
      <div className="flex w-full flex-col gap-2 sm:max-w-(--square) lg:sticky lg:top-24 lg:self-start">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-title min-w-0 grow">
              {t('write')}{' '}
              <span lang="th" className={`font-thai font-bold ${color.text}`}>
                {isHidden ? '?' : letter.letter}
              </span>
            </h1>
            <button
              type="button"
              aria-label={isHidden ? t('play') : `${t('play')} ${letter.spoken}`}
              onClick={sayLetter}
              className={`tile icon-button ${playing === letterAudio(letter) ? 'animate-pop bg-ink text-white' : 'bg-rule text-ink'}`}
            >
              <SpeakerIcon className="size-6" />
            </button>
            <button type="button" aria-label={t('nextLetter')} onClick={() => choose(nextLetter)} className="tile icon-button bg-rule">
              <ArrowIcon className="size-6" />
            </button>
          </div>
          <p className="truncate text-sm text-quiet">
            <span className="font-extrabold text-ink">{letter.meaning[language]}</span>
            {!isHidden && (
              <span lang="th" className="font-thai">
                {' '}
                {letter.word}
              </span>
            )}{' '}
            · {letter.pronunciation[language]}
          </p>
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
                choose(nextLetter)
                focusTab('watch')
              }}
              onRetry={() => setIsChecked(false)}
              onVerdict={() => {
                setIsChecked(true)
                sayLetter()
              }}
            />
          )}
        </div>
      </div>

      <section aria-labelledby="letters" className="pt-10 lg:pt-0">
        <h2 id="letters" className="section-title mb-3">
          {t('letters')}
        </h2>
        {classes.map((id) => (
          <ul key={id} aria-label={t(id)} className="mb-6 grid grid-cols-6 gap-2 min-[26rem]:grid-cols-8 lg:grid-cols-7 xl:grid-cols-8">
            {inClass(id).map((consonant) => (
              <li key={consonant.slug}>
                <button
                  type="button"
                  lang="th"
                  aria-current={consonant === letter || undefined}
                  onClick={() => choose(consonant)}
                  className={`tile w-full pb-1 font-thai text-2xl leading-[1.9] font-bold lg:pb-2 lg:text-3xl lg:leading-[1.9] ${consonant === letter ? 'bg-yellow text-ink' : classColors[id].block}`}
                >
                  {consonant.letter}
                </button>
              </li>
            ))}
          </ul>
        ))}
      </section>
      <AudioError show={failed} />
    </div>
  )
}

export default WritePage

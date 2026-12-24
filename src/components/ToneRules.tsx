import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ConsonantClass } from '../data/consonants'
import { marked, marks, toneRules, unmarked, type Spelling, type ToneClip } from '../data/tones'
import { useLanguage } from '../lib/language'
import { SpeakerIcon } from './SpeakerIcon'
import { ToneCurve } from './ToneCurve'

const classes: { id: ConsonantClass; letter: string }[] = [
  { id: 'middle', letter: 'ก' },
  { id: 'high', letter: 'ข' },
  { id: 'low', letter: 'ค' },
]
const shortcuts = ['shortcutTop', 'shortcutSame', 'shortcutLow', 'shortcutDead', 'shortcutHo'] as const

const choice =
  'cursor-pointer rounded-xl border border-neutral-200 bg-white px-1 py-2 text-center transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 aria-pressed:border-neutral-900 aria-pressed:bg-neutral-900 aria-pressed:text-white'

type Props = { play: (clip: ToneClip) => void; isPlaying: (clip: ToneClip) => boolean }

export const ToneRules = ({ play, isPlaying }: Props) => {
  const { language, t } = useLanguage()
  const [selectedClass, setSelectedClass] = useState<ConsonantClass>('middle')
  const [selectedSpelling, setSelectedSpelling] = useState<Spelling>('live')

  const rules = toneRules[selectedClass]
  // ๊ and ๋ have no rule outside the middle class, so moving to another class falls back to the plain syllable.
  const spelling = rules[selectedSpelling] ? selectedSpelling : 'live'
  const result = rules[spelling] ?? toneRules.middle.live!

  const choose = (nextClass: ConsonantClass, nextSpelling: Spelling) => {
    const clip = toneRules[nextClass][nextSpelling]
    setSelectedClass(nextClass)
    setSelectedSpelling(clip ? nextSpelling : 'live')
    play(clip ?? toneRules[nextClass].live!)
  }

  const spellingButton = (id: Spelling) => {
    const clip = rules[id]
    return (
      <button key={id} type="button" aria-pressed={id === spelling} disabled={!clip} onClick={() => choose(selectedClass, id)} className={`${choice} disabled:cursor-not-allowed disabled:border-dashed disabled:text-neutral-500 disabled:hover:border-neutral-200`}>
        <span lang="th" className="block font-thai text-2xl leading-relaxed">
          {clip?.thai ?? `◌${marks[id]}`}
        </span>
        <span className="block text-xs">{clip ? t(id) : t('middleOnly')}</span>
      </button>
    )
  }

  return (
    <section aria-labelledby="tone-rules" className="border-t border-neutral-200 pt-8 pb-6">
      <h2 id="tone-rules" className="text-xl font-semibold">
        {t('toneRules')}
      </h2>
      <p className="mt-2 mb-5 max-w-2xl text-neutral-600">{t('toneRulesIntro')}</p>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <div role="group" aria-labelledby="choose-class">
            <h3 id="choose-class" className="mb-2 font-semibold">
              {t('chooseClass')}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {classes.map(({ id, letter }) => (
                <button key={id} type="button" aria-pressed={id === selectedClass} onClick={() => choose(id, spelling)} className={choice}>
                  <span lang="th" className="block font-thai text-3xl leading-relaxed">
                    {letter}
                  </span>
                  <span className="block text-sm">{t(id)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-neutral-600">
              {t('classNames')}{' '}
              <Link to={`/consonants?class=${selectedClass}`} className="font-medium text-neutral-900 underline underline-offset-4">
                {t('seeLetters')}
              </Link>
            </p>
          </div>
          <div role="group" aria-labelledby="choose-spelling">
            <h3 id="choose-spelling" className="mb-2 font-semibold">
              {t('chooseSpelling')}
            </h3>
            <p className="mb-2 text-sm text-neutral-600">{t('withMark')}</p>
            <div className="grid grid-cols-4 gap-2">{marked.map(spellingButton)}</div>
            <p className="mt-4 mb-2 text-sm text-neutral-600">{t('withoutMark')}</p>
            <div className="grid grid-cols-3 gap-2">{unmarked.map(spellingButton)}</div>
            <dl className="mt-3 space-y-1 text-sm text-neutral-600">
              {(['live', 'dead'] as const).map((kind) => (
                <div key={kind}>
                  <dt className="inline font-semibold text-neutral-900">{t(kind)}: </dt>
                  <dd className="inline">{t(`${kind}Meaning`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {/* On a phone the result stays in view at the bottom while the choices above it are tapped. */}
        <button
          type="button"
          onClick={() => play(result)}
          className="group sticky bottom-3 z-10 flex cursor-pointer items-center gap-3 rounded-2xl border border-neutral-300 bg-white px-3 py-2 text-left shadow-lg transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 md:top-20 md:bottom-auto md:flex-col md:gap-2 md:self-start md:border-neutral-200 md:px-4 md:py-6 md:text-center md:shadow-none"
        >
          <span className="sr-only">{t('play')} </span>
          <span lang="th" className="font-thai text-4xl leading-relaxed md:text-6xl md:leading-relaxed">
            {result.thai}
          </span>
          <ToneCurve key={String(isPlaying(result))} clip={result} active={isPlaying(result)} className="w-16 shrink-0 md:w-36" />
          <span className="grow" aria-live="polite">
            <span className="block text-lg font-semibold md:text-xl">{t(`${result.tone}Tone`)}</span>
            <span className="block text-xs text-neutral-600 md:text-sm">
              {t(`${selectedClass}Class`)} + {t(spelling)}
            </span>
            <span className="block text-xs text-neutral-600 md:text-sm">
              {result.sound} · {result.meaning?.[language] ?? t('practiceSound')}
            </span>
          </span>
          <SpeakerIcon active={isPlaying(result)} />
        </button>
      </div>

      <h3 className="mt-8 mb-2 font-semibold">{t('shortcuts')}</h3>
      <ol className="max-w-2xl list-decimal space-y-1.5 pl-5 text-neutral-700 marker:text-neutral-500">
        {shortcuts.map((key) => (
          <li key={key}>
            {t(key)
              .split(/(◌.)/)
              .map((part, index) =>
                part.startsWith('◌') ? (
                  <span key={index} lang="th" className="font-thai text-xl leading-none">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
          </li>
        ))}
      </ol>

      <details className="mt-6 rounded-2xl border border-neutral-200">
        <summary className="cursor-pointer rounded-2xl px-4 py-3 font-medium focus-visible:outline-2 focus-visible:outline-neutral-900">{t('allRules')}</summary>
        <table className="w-full table-fixed border-t border-neutral-200 text-center">
          <thead className="text-sm">
            <tr>
              <td />
              {classes.map(({ id, letter }) => (
                <th key={id} scope="col" className="px-1 py-3 font-semibold">
                  {t(id)}{' '}
                  <span lang="th" className="font-thai">
                    {letter}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...unmarked, ...marked].map((id) => (
              <tr key={id} className="border-t border-neutral-100">
                <th scope="row" className="px-2 text-left text-sm font-normal sm:px-4">
                  {marks[id] && (
                    <span lang="th" className="mr-1 font-thai text-lg">
                      ◌{marks[id]}
                    </span>
                  )}
                  {t(id)}
                </th>
                {classes.map(({ id: consonantClass }) => {
                  const clip = toneRules[consonantClass][id]
                  return (
                    <td key={consonantClass} className="p-1">
                      {clip ? (
                        <button
                          type="button"
                          onClick={() => play(clip)}
                          className={`w-full cursor-pointer rounded-xl py-1 transition-colors focus-visible:outline-2 focus-visible:outline-neutral-900 ${isPlaying(clip) ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-100'}`}
                        >
                          <span className="sr-only">{t('play')} </span>
                          <span lang="th" className="block font-thai text-xl leading-relaxed">
                            {clip.thai}
                          </span>
                          <span className="block text-sm">{t(`${clip.tone}Tone`)}</span>
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-500">{t('notUsed')}</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

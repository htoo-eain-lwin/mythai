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
  'border border-rule bg-white px-1 py-2 text-center transition-colors enabled:hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white'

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
      <button key={id} type="button" aria-pressed={id === spelling} disabled={!clip} onClick={() => choose(selectedClass, id)} className={`${choice} disabled:bg-neutral-50 disabled:text-quiet`}>
        <span lang="th" className="block font-thai text-2xl leading-relaxed">
          {clip?.thai ?? <span className="font-sign">◌{marks[id]}</span>}
        </span>
        <span className="block text-xs">{clip ? t(id) : t('middleOnly')}</span>
      </button>
    )
  }

  return (
    <section aria-labelledby="tone-rules" className="border-t border-ink pt-8 pb-14">
      <h2 id="tone-rules" className="text-2xl font-semibold">
        {t('toneRules')}
      </h2>
      <p className="mt-3 mb-8 max-w-prose text-quiet">{t('toneRulesIntro')}</p>
      <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="space-y-8">
          <div role="group" aria-labelledby="choose-class">
            <h3 id="choose-class" className="mb-3 font-semibold">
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
            <p className="mt-2 text-sm text-quiet">
              {t('classNames')}{' '}
              <Link to={`/consonants?class=${selectedClass}`} className="font-medium text-ink underline decoration-accent underline-offset-4">
                {t('seeLetters')}
              </Link>
            </p>
          </div>
          <div role="group" aria-labelledby="choose-spelling">
            <h3 id="choose-spelling" className="mb-3 font-semibold">
              {t('chooseSpelling')}
            </h3>
            <p className="mb-2 text-sm text-quiet">{t('withMark')}</p>
            <div className="grid grid-cols-4 gap-2">{marked.map(spellingButton)}</div>
            <p className="mt-4 mb-2 text-sm text-quiet">{t('withoutMark')}</p>
            <div className="grid grid-cols-3 gap-2">{unmarked.map(spellingButton)}</div>
            <dl className="mt-3 space-y-1 text-sm text-quiet">
              {(['live', 'dead'] as const).map((kind) => (
                <div key={kind}>
                  <dt className="inline font-semibold text-ink">{t(kind)}: </dt>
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
          className={`sticky bottom-0 z-10 -mx-4 flex items-center gap-3 border-t border-ink bg-white px-4 py-3 text-left transition-colors sm:top-26 sm:bottom-auto sm:mx-0 sm:flex-col sm:gap-2 sm:self-start sm:border sm:px-4 sm:py-6 sm:text-center lg:py-10 ${isPlaying(result) ? 'text-accent' : 'hover:bg-neutral-50'}`}
        >
          <span className="sr-only">{t('play')} </span>
          <span lang="th" className="font-thai text-4xl leading-[1.6] sm:text-7xl sm:leading-[1.6] sm:font-light lg:text-8xl lg:leading-[1.6]">
            {result.thai}
          </span>
          <ToneCurve key={String(isPlaying(result))} clip={result} active={isPlaying(result)} className="w-16 shrink-0 sm:w-36 lg:w-48" />
          <span className="min-w-0 grow text-ink" aria-live="polite">
            <span className="block text-lg font-semibold sm:text-xl">{t(`${result.tone}Tone`)}</span>
            <span className="block text-xs text-quiet sm:text-sm">
              {t(`${selectedClass}Class`)} + {t(spelling)}
            </span>
            <span className="block text-xs text-quiet sm:text-sm">
              {result.sound} · {result.meaning?.[language] ?? t('practiceSound')}
            </span>
          </span>
          <SpeakerIcon className="size-5" />
        </button>
      </div>

      <h3 className="mt-12 mb-3 font-semibold">{t('shortcuts')}</h3>
      <ol className="max-w-prose list-decimal space-y-2 pl-5 marker:text-quiet">
        {shortcuts.map((key) => (
          <li key={key}>
            {t(key)
              .split(/(◌.)/)
              .map((part, index) =>
                part.startsWith('◌') ? (
                  <span key={index} lang="th" className="font-sign text-xl leading-none">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
          </li>
        ))}
      </ol>

      <details className="mt-8 border-y border-rule">
        <summary className="py-3 font-semibold hover:text-accent">{t('allRules')}</summary>
        <table className="w-full table-fixed border-t border-rule text-center">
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
              <tr key={id} className="border-t border-rule">
                <th scope="row" className="text-left text-sm font-normal">
                  {marks[id] && (
                    <span lang="th" className="mr-1 font-sign text-lg">
                      ◌{marks[id]}
                    </span>
                  )}
                  {t(id)}
                </th>
                {classes.map(({ id: consonantClass }) => {
                  const clip = toneRules[consonantClass][id]
                  return (
                    <td key={consonantClass} className="border-l border-rule p-0">
                      {clip ? (
                        <button
                          type="button"
                          onClick={() => play(clip)}
                          className={`w-full py-1 transition-colors focus-visible:relative ${isPlaying(clip) ? 'bg-accent text-white' : 'hover:bg-neutral-100'}`}
                        >
                          <span className="sr-only">{t('play')} </span>
                          <span lang="th" className="block font-thai text-xl leading-relaxed">
                            {clip.thai}
                          </span>
                          <span className="block text-sm">{t(`${clip.tone}Tone`)}</span>
                        </button>
                      ) : (
                        <span className="text-xs text-quiet">{t('notUsed')}</span>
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

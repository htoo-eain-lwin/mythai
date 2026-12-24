import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ConsonantClass } from '../data/consonants'
import { marked, marks, toneRules, unmarked, type Spelling, type ToneClip } from '../data/tones'
import type { Tone } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './SpeakerIcon'
import { ToneCurve } from './ToneCurve'

const classes: { id: ConsonantClass; letter: string }[] = [
  { id: 'middle', letter: 'ก' },
  { id: 'high', letter: 'ข' },
  { id: 'low', letter: 'ค' },
]
const shortcuts = ['shortcutTop', 'shortcutSame', 'shortcutLow', 'shortcutDead', 'shortcutHo'] as const

const choice =
  'tile flex flex-col items-center bg-rule px-0.5 pt-2 pb-3 text-center aria-pressed:bg-ink aria-pressed:text-white disabled:bg-neutral-100 disabled:text-quiet disabled:shadow-none'

type Props = { play: (clip: ToneClip) => void; isPlaying: (clip: ToneClip) => boolean; toneColors: Record<Tone, string> }

export const ToneRules = ({ play, isPlaying, toneColors }: Props) => {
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
      <button key={id} type="button" aria-pressed={id === spelling} disabled={!clip} onClick={() => choose(selectedClass, id)} className={choice}>
        <span lang="th" className="block font-thai text-2xl leading-relaxed font-bold">
          {clip?.thai ?? <span className="font-thai">◌{marks[id]}</span>}
        </span>
        <span className="block text-xs font-medium">
          <Phrases text={t(clip ? id : 'middleOnly')} />
        </span>
      </button>
    )
  }

  return (
    <section aria-labelledby="tone-rules" className="pb-14">
      <h2 id="tone-rules" className="text-3xl font-extrabold sm:text-4xl sm:leading-[1.5]">
        <Phrases text={t('toneRules')} />
      </h2>
      <p className="mt-3 mb-8 max-w-prose text-quiet">{t('toneRulesIntro')}</p>
      <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_12rem] sm:gap-6 md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <div className="space-y-8">
          <div role="group" aria-labelledby="choose-class">
            <h3 id="choose-class" className="mb-3 text-lg font-extrabold">
              {t('chooseClass')}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {classes.map(({ id, letter }) => (
                <button key={id} type="button" aria-pressed={id === selectedClass} onClick={() => choose(id, spelling)} className={choice}>
                  <span lang="th" className="block font-thai text-4xl leading-relaxed font-bold">
                    {letter}
                  </span>
                  <span className="block text-sm font-extrabold">{t(id)}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-quiet">
              {t('classNames')}{' '}
              <Link to={`/consonants?class=${selectedClass}`} className="font-medium text-ink underline decoration-2 underline-offset-4">
                {t('seeLetters')}
              </Link>
            </p>
          </div>
          <div role="group" aria-labelledby="choose-spelling">
            <h3 id="choose-spelling" className="mb-3 text-lg font-extrabold">
              {t('chooseSpelling')}
            </h3>
            <p className="mb-2 text-sm text-quiet">{t('withMark')}</p>
            <div className="grid grid-cols-4 gap-2">{marked.map(spellingButton)}</div>
            <p className="mt-4 mb-2 text-sm text-quiet">{t('withoutMark')}</p>
            <div className="grid grid-cols-3 gap-2">{unmarked.map(spellingButton)}</div>
            <dl className="mt-3 space-y-1 text-sm text-quiet">
              {(['live', 'dead'] as const).map((kind) => (
                <div key={kind}>
                  <dt className="inline font-extrabold text-ink">{t(kind)}: </dt>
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
          className={`tile sticky bottom-0 z-10 -mx-4 flex items-center gap-3 rounded-none px-4 pt-3 pb-4 text-left focus-visible:-outline-offset-4 focus-visible:outline-current sm:top-26 sm:bottom-auto sm:mx-0 sm:flex-col sm:gap-2 sm:self-start sm:rounded-md sm:py-6 sm:text-center lg:py-10 ${toneColors[result.tone]}`}
        >
          <span className="sr-only">{t('play')} </span>
          <span key={result.slug} lang="th" className="animate-pop font-thai text-4xl leading-[1.6] font-bold sm:text-7xl sm:leading-[1.6] lg:text-9xl lg:leading-[1.6]">
            {result.thai}
          </span>
          <ToneCurve key={String(isPlaying(result))} clip={result} active={isPlaying(result)} className="w-16 shrink-0 sm:w-36 lg:w-48" />
          <span className="min-w-0 grow" aria-live="polite">
            <span className="block text-lg font-extrabold sm:text-3xl">{t(`${result.tone}Tone`)}</span>
            <span className="block text-xs font-medium sm:text-sm">
              {t(`${selectedClass}Class`)} + {t(spelling)}
            </span>
            <span className="block text-xs font-medium sm:text-sm">
              {result.sound} · {result.meaning?.[language] ?? t('practiceSound')}
            </span>
          </span>
          <SpeakerIcon className="size-5" />
        </button>
      </div>

      <h3 className="mt-12 mb-3 text-xl font-extrabold">{t('shortcuts')}</h3>
      <ol className="max-w-prose list-decimal space-y-2 pl-6 marker:font-extrabold">
        {shortcuts.map((key) => (
          <li key={key}>
            {t(key)
              .split(/([\u0E00-\u0E7F◌]+)/)
              .map((part, index) =>
                /[\u0E00-\u0E7F]/.test(part) ? (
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

      <details className="mt-8">
        <summary className="tile bg-rule px-4 pt-3 pb-4 font-extrabold hover:bg-ink hover:text-white">{t('allRules')}</summary>
        <table className="mt-2 -ml-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1 text-center">
          <thead className="text-sm">
            <tr>
              <td />
              {classes.map(({ id, letter }) => (
                <th key={id} scope="col" className="px-1 py-3 font-extrabold">
                  {t(id)}{' '}
                  <span lang="th" className="font-thai max-sm:block">
                    {letter}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...unmarked, ...marked].map((id) => (
              <tr key={id}>
                <th scope="row" className="text-left text-sm font-normal">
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
                    <td key={consonantClass} className="p-0">
                      {clip ? (
                        <button
                          type="button"
                          onClick={() => play(clip)}
                          className={`tile w-full pt-1 pb-3 focus-visible:relative ${isPlaying(clip) ? 'animate-pop bg-ink text-white' : toneColors[clip.tone]}`}
                        >
                          <span className="sr-only">{t('play')} </span>
                          <span lang="th" className="block font-thai text-xl leading-relaxed font-bold">
                            {clip.thai}
                          </span>
                          <span className="block text-sm font-extrabold">{t(`${clip.tone}Tone`)}</span>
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

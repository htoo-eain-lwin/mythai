import { useState } from 'react'
import { consonants, type ConsonantClass } from '../data/consonants'
import { marks, soundOf, toneRules, type Spelling } from '../data/tones'
import type { Tone } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './SpeakerIcon'
import { Tabs } from './Tabs'
import { ToneCurve } from './ToneCurve'

const classes: ConsonantClass[] = ['middle', 'high', 'low']
const spellings: Spelling[] = ['live', 'ek', 'tho', 'tri', 'chattawa']
const inClass = (id: ConsonantClass) => consonants.filter((consonant) => consonant.class === id)

type Props = { play: (src: string) => void; playing: string | null; toneColors: Record<Tone, string> }

/** Every consonant with า, in each tone its class can take. */
export const ToneLetters = ({ play, playing, toneColors }: Props) => {
  const { t } = useLanguage()
  const [selected, setSelected] = useState<ConsonantClass>('middle')
  const columns = spellings.flatMap((id) => {
    const example = toneRules[selected][id]
    return example ? [{ mark: marks[id], example }] : []
  })

  return (
    <section aria-labelledby="tone-letters" className="pb-16">
      <h2 id="tone-letters" className="text-3xl font-extrabold sm:text-4xl sm:leading-[1.5]">
        <Phrases text={t('letterTones')} />
      </h2>
      <p className="mt-3 mb-6 max-w-prose text-quiet">{t('letterTonesIntro')}</p>
      <Tabs
        label={t('letterTones')}
        selected={selected}
        onSelect={setSelected}
        tabs={classes.map((id) => ({ id, label: t(id), count: inClass(id).length, color: 'bg-ink text-white' }))}
      />
      <table className="mt-4 -ml-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            <td className="sticky top-16 z-10 w-[13%] bg-white" />
            {columns.map(({ mark, example: { tone }, example }) => (
              <th key={tone} scope="col" className="sticky top-16 z-10 h-px bg-white p-0 pt-2">
                <div className={`tile flex h-full flex-col items-center justify-center gap-x-4 px-1 pt-3 pb-2 text-xs font-extrabold sm:text-sm lg:text-base xl:flex-row xl:text-lg ${toneColors[tone]}`}>
                  <ToneCurve clip={example} active={false} className="mb-1 w-full max-w-14 sm:max-w-20 sm:px-1 xl:px-0" />
                  <div className="flex flex-col items-center gap-x-2 sm:flex-row xl:flex-col">
                    {t(`${tone}Tone`)}
                    <span lang="th" className="block font-thai text-2xl leading-[1.6]">
                      ◌{mark}
                    </span>
                  </div>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {inClass(selected).map(({ letter }) => (
            <tr key={letter}>
              <th scope="row" className="py-1 text-left font-medium">
                <span lang="th" className="block font-thai text-3xl leading-[1.6] font-bold sm:text-4xl sm:leading-[1.6]">
                  {letter}
                </span>
                <span className="text-xs text-quiet sm:text-sm">{soundOf(letter)}aa</span>
              </th>
              {columns.map(({ mark = '', example: { tone } }) => {
                // The part after # keeps apart letters that share a recording, such as ด and ฎ.
                const src = `audio/tones/${soundOf(letter)}aa-${tone}.mp3#${letter}`
                return (
                  <td key={tone} className="h-px p-0">
                    <button
                      type="button"
                      onClick={() => play(src)}
                      className={`tile group relative flex size-full scroll-mt-36 flex-col items-center justify-center overflow-hidden pt-1 pb-4 ${playing === src ? `animate-pop ${toneColors[tone]}` : 'bg-rule/50'}`}
                    >
                      <span className="sr-only">{t('play')} </span>
                      <span lang="th" className="font-thai text-2xl leading-[1.8] font-bold sm:text-3xl sm:leading-[1.8]">
                        {letter}
                        {mark}า
                      </span>
                      <SpeakerIcon />
                      <span className={`absolute inset-x-0 bottom-0 h-1.5 transition-[height] group-hover:h-3 ${toneColors[tone]}`} />
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

import { useState } from 'react'
import { classes, type ConsonantClass } from '../data/consonants'
import { soundsIn, spellTone, syllableSlug, tones } from '../data/tones'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './Icons'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'
import { ToneCurve } from './ToneCurve'

type Props = { play: (slug: string) => void; isPlaying: (slug: string) => boolean }

/** Every consonant sound with า in the tones its group can make, always in the same order. Letters that sound the same share a row. */
export const ToneLetters = ({ play, isPlaying }: Props) => {
  const { t } = useLanguage()
  const [selected, setSelected] = useState<ConsonantClass>('middle')

  return (
    <section aria-labelledby="tone-letters" className="pb-14">
      <h2 id="tone-letters" className="section-title">
        <Phrases text={t('letterTones')} />
      </h2>
      <p className="mt-2 mb-6 max-w-prose text-quiet">{t('letterTonesIntro')}</p>
      <Tabs
        label={t('letterTones')}
        selected={selected}
        onSelect={setSelected}
        tabs={classes.map((id) => ({ id, label: t(id) }))}
      />
      <p className="mt-4 max-w-prose">
        <ThaiText text={t(`${selected}Rule`)} />
      </p>
      <table className="mt-4 -ml-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            <td className="sticky top-(--header) z-10 w-[13%] bg-white" />
            {tones.map(({ tone, practice }) => (
              <th key={tone} scope="col" className="sticky top-(--header) z-10 h-px bg-white p-0 pt-2">
                <div className={`tile flex h-full flex-col items-center justify-center gap-x-4 px-1 pt-3 pb-3 text-xs font-extrabold sm:text-sm lg:flex-row lg:text-lg ${toneColors[tone]}`}>
                  <ToneCurve clip={practice} active={false} className="mb-1 w-full max-w-14 sm:max-w-20 sm:px-1 lg:px-0" />
                  {t(`${tone}Tone`)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {soundsIn(selected).map(({ sound, letters: [letter, ...others] }) => (
            <tr key={sound}>
              <th scope="row" className="py-1 text-left font-medium">
                <span lang="th" className="block font-thai text-3xl leading-[1.6] font-bold sm:text-4xl sm:leading-[1.6]">
                  {letter}
                </span>
                {others.length > 0 && (
                  <span lang="th" className="-mt-1 block font-thai text-xs leading-[1.6] font-semibold whitespace-nowrap xs:text-base xs:leading-[1.6] sm:text-xl sm:leading-[1.6]">
                    {others.join(' ')}
                  </span>
                )}
                <span className="text-xs text-quiet sm:text-sm">{sound}aa</span>
              </th>
              {tones.map(({ tone }) => {
                const thai = spellTone(letter, selected, tone)
                if (!thai) {
                  return (
                    <td key={tone} className="text-2xl text-quiet">
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">{t('noTone')}</span>
                    </td>
                  )
                }
                const slug = syllableSlug(sound, tone)
                return (
                  <td key={tone} className="h-px p-0">
                    <button
                      type="button"
                      onClick={() => play(slug)}
                      className={`tile group relative flex size-full scroll-mt-36 flex-col items-center justify-center overflow-hidden pt-1 pb-4 ${isPlaying(slug) ? 'animate-pop bg-ink text-white' : 'bg-rule/50'}`}
                    >
                      <span className="sr-only">{t('play')} </span>
                      <span lang="th" className="font-thai text-2xl leading-[1.8] font-bold sm:text-3xl sm:leading-[1.8]">
                        {thai}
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
      <p className="mt-4 max-w-prose text-sm text-quiet">
        <ThaiText text={t('letterTonesNote')} />
      </p>
    </section>
  )
}

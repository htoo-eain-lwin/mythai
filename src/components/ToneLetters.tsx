import { useEffect, useState } from 'react'
import { classes, type ConsonantClass } from '../data/consonants'
import { letterSounds, spellSyllable, syllableAudio, vowelRows } from '../data/syllables'
import { lettersBySound, soundOf, tones, type Tone } from '../data/tones'
import { withConsonant, type Vowel } from '../data/vowels'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { preload } from '../lib/sounds'
import { Phrases } from './Phrases'
import { SpeakerIcon } from './Icons'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'
import { ToneCurve } from './ToneCurve'

type Props = { play: (src: string) => void; playing: string | null }

const cell = 'flex size-full flex-col items-center justify-center overflow-hidden rounded-md pt-1 pb-4'

/** One letter with every vowel, in the tones its group can make. The tones are always in the same order. */
export const ToneLetters = ({ play, playing }: Props) => {
  const { language, t } = useLanguage()
  const [group, setGroup] = useState<ConsonantClass>('middle')
  /** Each group keeps its own letter, so going back to a group shows what was open there. */
  const [letters, setLetters] = useState<Record<ConsonantClass, string>>({ middle: 'ก', high: 'ข', low: 'ค' })
  const letter = letters[group]
  const sameSound = lettersBySound(group).filter((other) => other !== letter && soundOf(other) === soundOf(letter))

  useEffect(() => void preload(letterSounds(letter, group)), [letter, group])

  const rules = { long: t(`${group}Rule`), short: t(`${group}Short`), extra: t('extraTones') }
  const titles = { long: t('longVowels'), short: t('shortVowels'), extra: t('extraVowels') }

  const syllable = (vowel: Vowel, tone: Tone) => {
    const thai = spellSyllable(letter, group, vowel, tone)
    if (!thai) {
      return (
        <span className="text-2xl text-quiet">
          <span aria-hidden="true">–</span>
          <span className="sr-only">{t('noTone')}</span>
        </span>
      )
    }
    const spelled = (
      <span lang="th" className="font-thai text-base leading-[2] font-bold whitespace-nowrap xs:text-xl xs:leading-[1.8] sm:text-3xl sm:leading-[1.8]">
        {thai}
      </span>
    )
    const audio = syllableAudio(letter, vowel, tone)
    if (!audio) return <span className={cell}>{spelled}</span>
    // The vowel keeps ใ and ไ apart, which can share a recording.
    const src = `${audio}#${vowel.slug}`
    return (
      <button type="button" onClick={() => play(src)} className={`tile group relative scroll-mt-36 ${cell} ${playing === src ? 'animate-pop bg-ink text-white' : 'bg-rule/50'}`}>
        <span className="sr-only">{t('play')} </span>
        {spelled}
        <SpeakerIcon />
        <span className={`absolute inset-x-0 bottom-0 h-1.5 transition-[height] group-hover:h-3 ${toneColors[tone]}`} />
      </button>
    )
  }

  return (
    <section aria-labelledby="tone-letters" className="pb-14">
      <h2 id="tone-letters" className="section-title">
        <Phrases text={t('letterTones')} />
      </h2>
      <p className="mt-2 mb-6 max-w-prose text-quiet">{t('letterTonesIntro')}</p>
      <h3 className="mb-3 text-lg font-extrabold">{t('chooseGroup')}</h3>
      <Tabs label={t('chooseGroup')} selected={group} onSelect={setGroup} tabs={classes.map((id) => ({ id, label: t(id) }))} />
      <h3 id="choose-letter" className="mt-6 mb-3 text-lg font-extrabold">
        {t('chooseLetter')}
      </h3>
      <div role="group" aria-labelledby="choose-letter" className="grid grid-cols-6 gap-2 sm:grid-cols-12">
        {lettersBySound(group).map((id) => (
          <button
            key={id}
            type="button"
            lang="th"
            aria-pressed={id === letter}
            onClick={() => setLetters({ ...letters, [group]: id })}
            className="tile bg-rule pt-0.5 pb-2 text-center font-thai text-2xl leading-[1.6] font-bold aria-pressed:bg-ink aria-pressed:text-white"
          >
            {id}
          </button>
        ))}
      </div>
      {sameSound.length > 0 && (
        <p className="mt-3 text-quiet">
          <ThaiText text={`${t('sameSound')} ${sameSound.join(' ')}`} />
        </p>
      )}
      <p className="mt-6 max-w-prose">{t('tapToHear')}</p>
      <table className="mt-2 -ml-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            <th scope="col" className="sticky top-(--header) z-10 w-[14%] bg-white pb-2 text-left align-bottom text-xs font-extrabold text-quiet sm:text-sm">
              {t('vowel')}
            </th>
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
        {vowelRows.map(({ group: length, vowels }) => (
          <tbody key={length}>
            <tr>
              <th scope="rowgroup" colSpan={tones.length + 1} className="pt-6 pb-2 text-left font-normal">
                <span className="block text-lg font-extrabold">{titles[length]}</span>
                <span className="block max-w-prose">
                  <ThaiText text={rules[length]} />
                </span>
              </th>
            </tr>
            {vowels.map((vowel) => (
              <tr key={vowel.slug}>
                <th scope="row" className="py-1 text-left text-xs font-medium text-quiet sm:text-sm">
                  <span lang="th" className="block font-thai text-base leading-[2] font-bold whitespace-nowrap xs:text-lg xs:leading-[1.8] text-ink sm:text-2xl sm:leading-[1.8]">
                    {withConsonant(vowel.pattern, '◌')}
                  </span>
                  {(language === 'my' && vowel.soundMy) || vowel.sound}
                </th>
                {tones.map(({ tone }) => (
                  <td key={tone} className="h-px p-0">
                    {syllable(vowel, tone)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="mt-4 max-w-prose text-sm text-quiet">
        <ThaiText text={t('letterTonesNote')} />
      </p>
    </section>
  )
}

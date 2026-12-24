import { useSearchParams } from 'react-router-dom'
import { classes, sampleLetter, type ConsonantClass } from '../data/consonants'
import type { Tone } from '../data/tones'
import { groupTones, vowelAudio, vowels, withConsonant, type Vowel, type VowelGroup } from '../data/vowels'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './Icons'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'

/** How the sample letter of each group sounds. */
const sampleSound: Record<ConsonantClass, string> = { middle: 'k', high: 'kh', low: 'kh' }
const lengths = ['short', 'long'] as const
const inGroup = (id: VowelGroup) => vowels.filter((vowel) => vowel.group === id)
/** Both lists are in the same order, so each short vowel lines up with its long partner. */
const pairs = inGroup('short').map((short, index) => ({ short, long: inGroup('long')[index] }))

export const VowelsPage = () => {
  const { language, t, digits } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const selected = classes.find((id) => id === params.get('group')) ?? 'middle'
  const toneOf = (group: keyof typeof groupTones) => groupTones[group][selected]

  const soundOf = (vowel: Vowel) => (language === 'my' && vowel.soundMy) || vowel.sound

  const tile = (vowel: Vowel, color: string, thai: string, reading: string) => {
    const src = vowelAudio(vowel, selected)
    return (
      <button
        type="button"
        onClick={() => play(src)}
        className={`tile flex size-full flex-col items-center justify-center px-1 pt-1 pb-3 ${playing === src ? 'animate-pop bg-ink text-white' : color}`}
      >
        <span className="sr-only">{t('play')} </span>
        <span lang="th" className="font-thai text-3xl leading-[1.7] font-bold sm:text-4xl sm:leading-[1.7]">
          {thai}
        </span>
        <span className="flex items-center gap-1.5 text-sm font-extrabold">
          <SpeakerIcon />
          {reading}
        </span>
      </button>
    )
  }
  const syllable = (vowel: Vowel, tone: Tone) =>
    tile(vowel, toneColors[tone], withConsonant(vowel.pattern, sampleLetter[selected]), sampleSound[selected] + vowel.sound)

  return (
    <div className="max-w-3xl">
      <h1 className="page-title mb-4">
        {t('vowels')} <span className="text-quiet tabular-nums">{digits(vowels.length)}</span>
      </h1>
      <Tabs
        label={t('vowels')}
        selected={selected}
        onSelect={(group) => setParams({ group }, { replace: true })}
        tabs={classes.map((id) => ({ id, label: t(id) }))}
      />
      <p className="mt-4 max-w-prose">
        <ThaiText text={t(`${selected}Vowels`)} />
      </p>
      <table className="mt-4 -ml-1.5 w-[calc(100%+0.75rem)] table-fixed border-separate border-spacing-1.5 text-center">
        <thead>
          <tr>
            <th scope="col" className="sticky top-(--header) z-10 w-[32%] bg-white text-left align-bottom text-sm font-extrabold text-quiet">
              {t('vowel')}
            </th>
            {lengths.map((length) => (
              <th key={length} scope="col" className="sticky top-(--header) z-10 bg-white p-0 pt-2">
                <div className={`tile px-1 pt-2 pb-3 font-extrabold sm:text-lg ${toneColors[toneOf(length)]}`}>
                  {t(length)}
                  <span className="block text-sm font-medium">
                    {t('tone')}: {t(`${toneOf(length)}Tone`)}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pairs.map((pair) => (
            <tr key={pair.short.slug}>
              <th scope="row" className="text-left">
                {/* In the order of the columns beside it. */}
                <span className="grid grid-cols-2 gap-1">
                  {lengths.map((length) => (
                    <span key={length} className="text-xs font-medium text-quiet xs:text-sm">
                      <span lang="th" className="block font-thai text-xl leading-[1.8] font-bold text-ink sm:text-2xl sm:leading-[1.8]">
                        {withConsonant(pair[length].pattern, '◌')}
                      </span>
                      {soundOf(pair[length])}
                    </span>
                  ))}
                </span>
              </th>
              {lengths.map((length) => (
                <td key={length} className="h-px p-0">
                  {syllable(pair[length], toneOf(length))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="section-title mt-10 mb-3">{t('extraVowels')}</h2>
      <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {inGroup('extra').map((vowel) => (
          <li key={vowel.slug}>{syllable(vowel, toneOf('extra'))}</li>
        ))}
      </ul>
      <h2 className="section-title mt-10">{t('standaloneVowels')}</h2>
      <p className="mt-1 mb-3 text-sm text-quiet">{t('standaloneHint')}</p>
      <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {inGroup('standalone').map((vowel) => (
          <li key={vowel.slug}>{tile(vowel, 'bg-rule text-ink', vowel.pattern, vowel.sound)}</li>
        ))}
      </ul>
      <p className="mt-10 max-w-prose text-sm text-quiet">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </div>
  )
}

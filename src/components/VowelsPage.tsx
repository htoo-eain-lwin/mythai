import { useSearchParams } from 'react-router-dom'
import type { ConsonantClass } from '../data/consonants'
import { groupTones, vowels, withConsonant, type Tone, type Vowel, type VowelGroup } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { toneColors } from '../lib/toneColors'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'

const classes: { id: ConsonantClass; letter: string; sound: string }[] = [
  { id: 'middle', letter: 'ก', sound: 'k' },
  { id: 'high', letter: 'ข', sound: 'kh' },
  { id: 'low', letter: 'ค', sound: 'kh' },
]
const lengths = ['short', 'long'] as const
const inGroup = (id: VowelGroup) => vowels.filter((vowel) => vowel.group === id)
/** Both lists are in the same order, so each short vowel lines up with its long partner. */
const pairs = inGroup('short').map((short, index) => ({ short, long: inGroup('long')[index] }))

export const VowelsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const requested = classes.findIndex(({ id }) => id === params.get('group'))
  const position = Math.max(requested, 0)
  const { id: selected, letter, sound } = classes[position]
  const toneOf = (group: 'short' | 'long' | 'extra') => groupTones[group][position]

  const soundOf = (vowel: Vowel) => (language === 'my' && vowel.soundMy) || vowel.sound

  const tile = (src: string, color: string, thai: string, reading: string) => (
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
  const syllable = (vowel: Vowel, tone: Tone) =>
    tile(`audio/vowels/${selected}/${vowel.slug}.mp3`, toneColors[tone], withConsonant(vowel.pattern, letter), sound + vowel.sound)

  return (
    <div className="max-w-3xl pt-8 sm:pt-10">
      <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl sm:leading-[1.6]">
        {t('vowels')} <span className="text-quiet tabular-nums">{vowels.length}</span>
      </h1>
      <Tabs
        label={t('vowels')}
        selected={selected}
        onSelect={(group) => setParams({ group }, { replace: true })}
        tabs={classes.map(({ id }) => ({ id, label: t(id), color: 'bg-ink text-white' }))}
      />
      <p className="mt-4 max-w-prose">
        <ThaiText text={t(`${selected}Vowels`)} />
      </p>
      <table className="mt-4 -ml-1.5 w-[calc(100%+0.75rem)] table-fixed border-separate border-spacing-1.5 text-center">
        <thead>
          <tr>
            <th scope="col" className="sticky top-(--header) z-10 w-[29%] bg-white text-left align-bottom text-sm font-extrabold text-quiet">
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
                {lengths.map((length) => (
                  <span key={length} className="flex items-center gap-2 text-sm font-medium text-quiet">
                    <span lang="th" className="font-thai text-xl leading-[1.8] font-bold text-ink sm:w-16 sm:text-2xl sm:leading-[1.8]">
                      {withConsonant(pair[length].pattern, '◌')}
                    </span>
                    {soundOf(pair[length])}
                  </span>
                ))}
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
      <h2 className="mt-8 mb-3 text-2xl font-extrabold">{t('extraVowels')}</h2>
      <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {inGroup('extra').map((vowel) => (
          <li key={vowel.slug}>{syllable(vowel, toneOf('extra'))}</li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-extrabold">{t('standaloneVowels')}</h2>
      <p className="mb-3 text-sm text-quiet">{t('standaloneHint')}</p>
      <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {inGroup('standalone').map((vowel) => (
          <li key={vowel.slug}>{tile(`audio/vowels/${vowel.slug}.mp3`, 'bg-rule text-ink', vowel.pattern, vowel.sound)}</li>
        ))}
      </ul>
      <p className="mt-10 max-w-prose text-sm text-quiet">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </div>
  )
}

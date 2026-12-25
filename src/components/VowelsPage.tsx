import { useSearchParams } from 'react-router-dom'
import { classes, sampleLetter, type ConsonantClass } from '../data/consonants'
import type { Tone } from '../data/tones'
import { groupTones, vowelAudio, vowels, withConsonant, type Vowel, type VowelGroup } from '../data/vowels'
import { toneColors } from '../lib/colors'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { PageTitle } from './PageTitle'
import { SyllableTile } from './SyllableTile'
import { Tabs } from './Tabs'
import { ThaiText } from './ThaiText'

/** How the sample letter of each group sounds. */
const sampleSound: Record<ConsonantClass, string> = { middle: 'k', high: 'kh', low: 'kh' }
const lengths = ['short', 'long'] as const
const inGroup = (id: VowelGroup) => vowels.filter((vowel) => vowel.group === id)
/** Both lists are in the same order, so each short vowel lines up with its long partner. */
const pairs = inGroup('short').map((short, index) => ({ short, long: inGroup('long')[index] }))
/** Side by side on a wide screen. Elsewhere the second follows the first like one table. */
const halves = [pairs.slice(0, pairs.length / 2), pairs.slice(pairs.length / 2)]

export const VowelsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const selected = classes.find((id) => id === params.get('group')) ?? 'middle'
  const toneOf = (group: keyof typeof groupTones) => groupTones[group][selected]

  const soundOf = (vowel: Vowel) => (language === 'my' && vowel.soundMy) || vowel.sound

  const tile = (vowel: Vowel, thai: string, reading: string, color?: string) => {
    const src = vowelAudio(vowel, selected)
    return (
      <SyllableTile
        thai={thai}
        thaiClass="text-3xl leading-[1.7] sm:text-4xl sm:leading-[1.7]"
        reading={reading}
        color={color}
        isPlaying={playing === src}
        onPlay={() => play(src)}
      />
    )
  }
  const syllable = (vowel: Vowel, tone: Tone) =>
    tile(vowel, withConsonant(vowel.pattern, sampleLetter[selected]), sampleSound[selected] + vowel.sound, toneColors[tone])

  return (
    <>
      <PageTitle label="vowels" count={vowels.length} />
      <div className="mt-4">
        <Tabs
          label={t('vowels')}
          selected={selected}
          onSelect={(group) => setParams({ group }, { replace: true })}
          tabs={classes.map((id) => ({ id, label: t(id) }))}
        />
      </div>
      <p className="lead mt-4">
        <ThaiText text={t(`${selected}Vowels`)} />
      </p>
      <div className="mt-2 gap-x-10 lg:grid lg:grid-cols-2 lg:items-start">
        {halves.map((half, index) => (
          <table key={index} className={`-ml-2 w-[calc(100%+1rem)] table-fixed border-separate border-spacing-2 text-center ${index > 0 ? 'max-lg:-mt-4' : ''}`}>
            <colgroup>
              <col className="w-[34%]" />
              <col />
              <col />
            </colgroup>
            {/* Hidden from the eye only, because a screen reader names the columns from it. */}
            <thead className={index > 0 ? 'max-lg:sr-only' : ''}>
              <tr>
                <th scope="col" className="sticky top-(--header) z-10 bg-white text-left align-bottom text-sm font-extrabold text-quiet">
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
              {half.map((pair) => (
                <tr key={pair.short.slug}>
                  <th scope="row" className="text-left">
                    {/* In the order of the columns beside it. */}
                    <span className="grid grid-cols-2 gap-1">
                      {lengths.map((length) => (
                        <span key={length} className="text-xs font-medium text-quiet xs:text-sm">
                          <span lang="th" className="block font-thai text-xl leading-[1.8] font-bold whitespace-nowrap text-ink xs:text-2xl xs:leading-[1.8]">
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
        ))}
      </div>
      <div className="gap-x-10 lg:grid lg:grid-cols-2">
        <section aria-labelledby="extra-vowels" className="mt-10">
          <h2 id="extra-vowels" className="section-title mb-4">
            {t('extraVowels')}
          </h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {inGroup('extra').map((vowel) => (
              <li key={vowel.slug}>{syllable(vowel, toneOf('extra'))}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="standalone-vowels" className="mt-10">
          <h2 id="standalone-vowels" className="section-title mb-4">
            {t('standaloneVowels')}
          </h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {inGroup('standalone').map((vowel) => (
              <li key={vowel.slug}>{tile(vowel, vowel.pattern, vowel.sound)}</li>
            ))}
          </ul>
          <p className="note mt-3">{t('standaloneHint')}</p>
        </section>
      </div>
      <p className="note mt-10">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </>
  )
}

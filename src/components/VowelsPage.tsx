import { useSearchParams } from 'react-router-dom'
import { groupTones, vowels, withConsonant, type Vowel, type VowelGroup } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { Tabs } from './Tabs'

const groups: VowelGroup[] = ['short', 'long', 'extra', 'standalone']
const examples = [
  { letter: 'ก', class: 'middle', color: 'bg-middle text-white', sound: 'k' },
  { letter: 'ข', class: 'high', color: 'bg-high text-white', sound: 'kh' },
  { letter: 'ค', class: 'low', color: 'bg-low text-white', sound: 'kh' },
] as const
const inGroup = (id: VowelGroup) => vowels.filter((vowel) => vowel.group === id)
const audioFor = ({ slug }: Vowel) => `audio/vowels/${slug}.mp3`
const syllableAudioFor = ({ slug }: Vowel, consonantClass: string) => `audio/vowels/${consonantClass}/${slug}.mp3`

export const VowelsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const requested = params.get('group')
  const selected = requested === 'all' ? 'all' : (groups.find((id) => id === requested) ?? 'short')
  const shown = selected === 'all' ? groups : [selected]

  const soundOf = (vowel: Vowel) => (language === 'my' && vowel.soundMy ? `${vowel.soundMy} · ${vowel.sound}` : vowel.sound)

  const listen = (src: string, color: string) => ({
    type: 'button' as const,
    onClick: () => play(src),
    className: `tile flex size-full flex-col items-center justify-center px-1 pt-1 pb-3 hover:scale-105 ${playing === src ? 'animate-pop bg-yellow text-ink' : color}`,
  })
  /** The reading under a syllable, with the speaker that says it can be heard. */
  const reading = (src: string, sound: string) => (
    <span className="flex items-center gap-1 text-xs font-extrabold xs:gap-1.5 xs:text-sm">
      <span className="relative">
        {playing === src && <SpeakerIcon className="absolute size-4 motion-safe:animate-ping" />}
        <SpeakerIcon />
      </span>
      {sound}
    </span>
  )

  return (
    <div className="pt-8 sm:pt-10">
      <h1 className="mb-6 text-3xl font-extrabold sm:text-4xl sm:leading-[1.6]">
        {t('vowels')} <span className="text-quiet tabular-nums">{vowels.length}</span>
      </h1>
      <Tabs
        label={t('vowels')}
        selected={selected}
        onSelect={(id) => setParams({ group: id }, { replace: true })}
        tabs={[
          ...groups.map((id) => ({ id, label: t(id), count: inGroup(id).length, color: 'bg-yellow text-ink' })),
          { id: 'all' as const, label: t('all'), count: vowels.length, color: 'bg-yellow text-ink' },
        ]}
      />
      {shown.map((id) => {
        const tones = groupTones[id]
        return (
          <section key={id} aria-labelledby={`group-${id}`} className="mb-10">
            <h2 id={`group-${id}`} className={selected === 'all' ? 'pt-8 text-2xl font-extrabold' : 'sr-only'}>
              {t(`${id}Vowels`)}
            </h2>
            {tones ? (
              <table className="mt-4 -ml-1.5 w-[calc(100%+0.75rem)] table-fixed border-separate border-spacing-1.5 text-center">
                <thead>
                  <tr>
                    <th scope="col" className="w-[23%] text-left align-bottom text-sm font-extrabold text-quiet sm:w-[28%]">
                      {t('vowel')}
                    </th>
                    {examples.map((example, index) => (
                      <th key={example.letter} scope="col" className={`rounded-md px-0.5 pt-1 pb-3 align-top text-sm font-extrabold ${example.color}`}>
                        <span lang="th" className="block font-thai text-5xl leading-[1.5] font-bold">
                          {example.letter}
                        </span>
                        <span className="block sm:text-lg">{t(example.class)}</span>
                        <span className="block font-medium">
                          {t('tone')}: {t(`${tones[index]}Tone`)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inGroup(id).map((vowel) => (
                    <tr key={vowel.slug}>
                      <th scope="row" className="text-left font-extrabold">
                        <span lang="th" className="block font-thai text-2xl leading-[1.7] font-bold xs:text-3xl sm:inline-block sm:w-28 sm:text-4xl sm:leading-[1.7]">
                          {withConsonant(vowel.pattern, '◌')}
                        </span>
                        <span className="text-sm sm:text-base">{soundOf(vowel)}</span>
                      </th>
                      {examples.map((example) => {
                        const src = syllableAudioFor(vowel, example.class)
                        return (
                          <td key={example.letter} className="h-px p-0">
                            <button {...listen(src, example.color)}>
                              <span className="sr-only">{t('play')} </span>
                              <span lang="th" className="font-thai text-2xl leading-[1.7] font-bold xs:text-3xl sm:text-4xl sm:leading-[1.7]">
                                {withConsonant(vowel.pattern, example.letter)}
                              </span>
                              {reading(src, example.sound + vowel.sound)}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {/* Pink, because these four take no consonant and so have no class. */}
                {inGroup(id).map((vowel) => (
                  <li key={vowel.slug}>
                    <button {...listen(audioFor(vowel), 'bg-pink text-white')}>
                      <span className="sr-only">{t('play')} </span>
                      <span lang="th" className="pb-4 font-thai text-7xl leading-[1.5] font-bold sm:text-8xl sm:leading-[1.5]">
                        {vowel.pattern}
                      </span>
                      {reading(audioFor(vowel), soundOf(vowel))}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
      <p className="max-w-prose text-sm text-quiet">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </div>
  )
}

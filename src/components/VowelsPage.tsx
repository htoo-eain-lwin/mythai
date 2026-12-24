import { useSearchParams } from 'react-router-dom'
import { groupTones, vowels, withConsonant, type Vowel, type VowelGroup } from '../data/vowels'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { Tabs } from './Tabs'

const groups: VowelGroup[] = ['short', 'long', 'extra', 'standalone']
const examples = [
  { letter: 'ก', class: 'middle', sound: 'k' },
  { letter: 'ข', class: 'high', sound: 'kh' },
  { letter: 'ค', class: 'low', sound: 'kh' },
] as const
const inGroup = (id: VowelGroup) => vowels.filter((vowel) => vowel.group === id)
const audioFor = ({ slug }: Vowel) => `/audio/vowels/${slug}.mp3`
const syllableAudioFor = ({ slug }: Vowel, consonantClass: string) => `/audio/vowels/${consonantClass}/${slug}.mp3`

export const VowelsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const requested = params.get('group')
  const selected = requested === 'all' ? 'all' : (groups.find((id) => id === requested) ?? 'short')
  const shown = selected === 'all' ? groups : [selected]

  const soundOf = (vowel: Vowel) => (language === 'my' && vowel.soundMy ? `${vowel.soundMy} · ${vowel.sound}` : vowel.sound)

  const listen = (src: string) => ({
    type: 'button' as const,
    onClick: () => play(src),
    className: `group flex size-full flex-col items-center justify-center px-1 pt-2 pb-3 transition-colors focus-visible:relative ${playing === src ? 'bg-accent text-white' : 'hover:bg-neutral-100'}`,
  })
  /** The reading under a syllable, with the speaker that says it can be heard. */
  const reading = (src: string, sound: string) => (
    <span className={`flex items-center gap-1.5 text-sm ${playing === src ? '' : 'text-quiet'}`}>
      <SpeakerIcon className="size-3.5" />
      {sound}
    </span>
  )

  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="mb-6 text-3xl font-semibold">
        {t('vowels')} <span className="font-normal text-quiet tabular-nums">{vowels.length}</span>
      </h1>
      <Tabs
        label={t('vowels')}
        selected={selected}
        onSelect={(id) => setParams({ group: id }, { replace: true })}
        tabs={[
          ...groups.map((id) => ({ id, label: t(id), count: inGroup(id).length })),
          { id: 'all' as const, label: t('all'), count: vowels.length },
        ]}
      />
      {shown.map((id) => {
        const tones = groupTones[id]
        return (
          <section key={id} aria-labelledby={`group-${id}`} className="mb-10">
            <h2 id={`group-${id}`} className={selected === 'all' ? 'border-b border-ink pt-8 pb-2 font-semibold' : 'sr-only'}>
              {t(`${id}Vowels`)}
            </h2>
            {tones ? (
              <table className="w-full table-fixed text-center">
                <thead>
                  <tr className="border-b border-rule">
                    <th scope="col" className="w-[24%] py-3 text-left text-sm font-normal text-quiet sm:w-[31%]">
                      {t('vowel')}
                    </th>
                    {examples.map((example, index) => (
                      <th key={example.letter} scope="col" className="px-1 py-3 text-sm font-semibold">
                        <span lang="th" className="block font-thai text-2xl font-normal">
                          {example.letter}
                        </span>
                        {t(example.class)}
                        <span className="block font-normal text-quiet">
                          {t('tone')}: {t(`${tones[index]}Tone`)}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inGroup(id).map((vowel) => (
                    <tr key={vowel.slug} className="border-b border-rule">
                      <th scope="row" className="py-2 text-left font-normal">
                        <span lang="th" className="block font-sign text-3xl leading-[1.7] text-quiet sm:inline-block sm:w-24">
                          {withConsonant(vowel.pattern, '◌')}
                        </span>
                        <span className="text-sm">{soundOf(vowel)}</span>
                      </th>
                      {examples.map((example) => {
                        const src = syllableAudioFor(vowel, example.class)
                        return (
                          <td key={example.letter} className="h-px border-l border-rule p-0">
                            <button {...listen(src)}>
                              <span className="sr-only">{t('play')} </span>
                              <span lang="th" className="font-thai text-3xl leading-[1.7]">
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
              <ul className="grid grid-cols-2 border-l border-rule sm:grid-cols-4">
                {inGroup(id).map((vowel) => (
                  <li key={vowel.slug} className="border-r border-b border-rule">
                    <button {...listen(audioFor(vowel))}>
                      <span className="sr-only">{t('play')} </span>
                      <span lang="th" className="py-4 font-thai text-7xl leading-[1.5] font-light">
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

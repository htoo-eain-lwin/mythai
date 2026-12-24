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

  return (
    <>
      <h1 className="sr-only">{t('vowels')}</h1>
      <Tabs
        label={t('vowels')}
        selected={selected}
        onSelect={(id) => {
          setParams({ group: id }, { replace: true })
          window.scrollTo({ top: 0 })
        }}
        tabs={[
          ...groups.map((id) => ({ id, label: t(id), count: inGroup(id).length })),
          { id: 'all' as const, label: t('all'), count: vowels.length },
        ]}
      />
      {shown.map((id) => {
        const tones = groupTones[id]
        return (
          <section key={id} aria-labelledby={`group-${id}`} className="pt-4 pb-6">
            <h2 id={`group-${id}`} className="mb-4 text-xl font-semibold">
              {t(`${id}Vowels`)}
            </h2>
            {tones ? (
              <div className="overflow-x-auto rounded-2xl border border-neutral-200">
                <table className="w-full text-center">
                  <thead className="border-b border-neutral-200 text-sm">
                    <tr>
                      <th scope="col" className="hidden w-16 px-2 font-medium text-neutral-500 sm:table-cell">
                        {t('number')}
                      </th>
                      <th scope="col" className="px-3 text-left font-semibold">
                        {t('vowel')}
                      </th>
                      {examples.map((example, index) => (
                        <th key={example.letter} scope="col" className="px-2 py-3 font-semibold">
                          {t(example.class)}{' '}
                          <span lang="th" className="font-thai">
                            {example.letter}
                          </span>
                          <span className="block text-xs font-normal text-neutral-500">
                            {t('tone')}: {t(`${tones[index]}Tone`)}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {inGroup(id).map((vowel, index) => (
                      <tr key={vowel.slug} className="border-b border-neutral-100 last:border-0">
                        <td className="hidden px-2 text-sm text-neutral-500 tabular-nums sm:table-cell">{index + 1}</td>
                        <th scope="row" className="px-3 text-left font-normal whitespace-nowrap">
                          <span lang="th" className="mr-3 inline-block font-thai text-3xl leading-loose">
                            {withConsonant(vowel.pattern, '◌')}
                          </span>
                          <span className="block text-sm text-neutral-500 sm:inline">{soundOf(vowel)}</span>
                        </th>
                        {examples.map((example) => {
                          const src = syllableAudioFor(vowel, example.class)
                          return (
                            <td key={example.letter} className="p-1">
                              <button
                                type="button"
                                onClick={() => play(src)}
                                className="group flex w-full cursor-pointer flex-col items-center justify-center gap-x-4 gap-y-1 rounded-xl px-1 py-2 transition-colors hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-neutral-900 sm:flex-row"
                              >
                                <span className="sr-only">{t('play')} </span>
                                <span className="sm:min-w-14">
                                  <span lang="th" className="block font-thai text-2xl leading-relaxed">
                                    {withConsonant(vowel.pattern, example.letter)}
                                  </span>
                                  <span className="text-sm text-neutral-500">
                                    {example.sound}
                                    {vowel.sound}
                                  </span>
                                </span>
                                <SpeakerIcon active={playing === src} />
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {inGroup(id).map((vowel) => (
                  <li key={vowel.slug}>
                    <button
                      type="button"
                      onClick={() => play(audioFor(vowel))}
                      className="group flex size-full cursor-pointer flex-col items-center rounded-2xl border border-neutral-200 px-3 py-5 transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                    >
                      <span className="sr-only">{t('play')} </span>
                      <span lang="th" className="font-thai text-5xl leading-relaxed">
                        {vowel.pattern}
                      </span>
                      <span className="mb-4 text-neutral-500">{soundOf(vowel)}</span>
                      <SpeakerIcon active={playing === audioFor(vowel)} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
      <p className="text-sm text-neutral-600">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </>
  )
}

import { useSearchParams } from 'react-router-dom'
import { consonants, type Consonant, type ConsonantClass } from '../data/consonants'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { SpeakerIcon } from './SpeakerIcon'
import { Tabs } from './Tabs'

const classes: ConsonantClass[] = ['middle', 'high', 'low']
const inClass = (id: ConsonantClass) => consonants.filter((consonant) => consonant.class === id)
const audioFor = ({ slug }: Consonant) => `/audio/consonants/${slug}.mp3`

export const ConsonantsPage = () => {
  const { language, t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params, setParams] = useSearchParams()

  const requested = params.get('class')
  const selected = requested === 'all' ? 'all' : (classes.find((id) => id === requested) ?? 'middle')
  const shown = selected === 'all' ? classes : [selected]

  return (
    <>
      <h1 className="sr-only">{t('consonants')}</h1>
      <Tabs
        label={t('consonants')}
        selected={selected}
        onSelect={(id) => {
          setParams({ class: id }, { replace: true })
          window.scrollTo({ top: 0 })
        }}
        tabs={[
          ...classes.map((id) => ({ id, label: t(id), count: inClass(id).length })),
          { id: 'all' as const, label: t('all'), count: consonants.length },
        ]}
      />
      {shown.map((id) => (
        <section key={id} aria-labelledby={`class-${id}`} className="pt-4 pb-6">
          <h2 id={`class-${id}`} className="mb-4 text-xl font-semibold">
            {t(`${id}Class`)}
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {inClass(id).map((consonant) => (
              <li key={consonant.letter}>
                <button
                  type="button"
                  onClick={() => play(audioFor(consonant))}
                  className="group flex size-full cursor-pointer flex-col items-center rounded-2xl border border-neutral-200 bg-white px-3 py-5 text-center transition-colors hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                >
                  <span className="sr-only">{t('play')} </span>
                  <span lang="th" className="font-thai text-6xl leading-tight">
                    {consonant.letter}
                  </span>
                  <img src={`/images/${consonant.slug}.svg`} alt="" width="80" height="80" loading="lazy" className="my-3 size-20" />
                  <span lang="th" className="font-thai text-2xl leading-relaxed">
                    {consonant.word}
                  </span>
                  <span className="font-semibold">{consonant.meaning[language]}</span>
                  <span className="mb-4 text-sm text-neutral-500">{consonant.pronunciation[language]}</span>
                  <span className="mt-auto">
                    <SpeakerIcon active={playing === audioFor(consonant)} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-neutral-600">{t('vowelHint')}</p>
      <AudioError show={failed} />
    </>
  )
}

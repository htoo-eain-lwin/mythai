import { useSearchParams } from 'react-router-dom'
import { tones } from '../data/tones'
import { useLanguage } from '../lib/language'
import { useAudio } from '../lib/useAudio'
import { AudioError } from './AudioError'
import { FiveTones } from './FiveTones'
import { PageTitle } from './PageTitle'
import { Tabs } from './Tabs'
import { ToneLetters } from './ToneLetters'

export const TonesPage = () => {
  const { t } = useLanguage()
  const { play, playing, failed } = useAudio()
  const [params] = useSearchParams()
  const view = params.get('view') === 'letters' ? 'letters' : 'five'
  const View = view === 'letters' ? ToneLetters : FiveTones

  return (
    <>
      <PageTitle label="tones" count={tones.length} />
      <div className="mt-4 mb-6">
        <Tabs
          label={t('tones')}
          selected={view}
          tabs={[
            { id: 'five', label: t('tabFive'), to: '/tones' },
            { id: 'letters', label: t('tabLetters'), to: '/tones?view=letters' },
          ]}
        />
      </div>
      <View play={play} playing={playing} />
      <AudioError show={failed} />
    </>
  )
}

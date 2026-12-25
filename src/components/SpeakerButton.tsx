import { useLanguage } from '../lib/language'
import { SpeakerIcon } from './Icons'

type Props = {
  /** What it says. Left out when the label must not give it away. */
  name?: string
  isPlaying: boolean
  onPlay: () => void
}

export const SpeakerButton = ({ name = '', isPlaying, onPlay }: Props) => {
  const { t } = useLanguage()
  return (
    <button type="button" aria-label={`${t('play')} ${name}`.trim()} onClick={onPlay} className={`tile icon-button ${isPlaying ? 'animate-pop bg-ink text-white' : 'bg-rule text-ink'}`}>
      <SpeakerIcon className="size-6" />
    </button>
  )
}

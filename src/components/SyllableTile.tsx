import { useLanguage } from '../lib/language'
import { SpeakerIcon } from './Icons'

type Props = {
  thai: string
  /** Sets the size of the Thai text, which depends on how many tiles stand in a row. */
  thaiClass: string
  reading?: string
  /** The colour of its tone. */
  color?: string
  isPlaying: boolean
  onPlay: () => void
}

/** A syllable to tap and hear, with its tone as a coloured edge. */
export const SyllableTile = ({ thai, thaiClass, reading, color, isPlaying, onPlay }: Props) => {
  const { t } = useLanguage()
  return (
    <button
      type="button"
      onClick={onPlay}
      className={`tile group relative flex size-full scroll-mt-36 flex-col items-center justify-center overflow-hidden px-0.5 pt-1 pb-4 ${isPlaying ? 'animate-pop bg-ink text-white' : 'bg-rule text-ink'}`}
    >
      <span className="sr-only">{t('play')} </span>
      <span lang="th" className={`font-thai font-bold whitespace-nowrap ${thaiClass}`}>
        {thai}
      </span>
      <span className="flex items-center gap-1.5 text-sm font-extrabold">
        <SpeakerIcon />
        {reading}
      </span>
      {color && <span className={`absolute inset-x-0 bottom-0 h-1.5 transition-[height] group-hover:h-3 ${color}`} />}
    </button>
  )
}

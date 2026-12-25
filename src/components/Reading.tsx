import { toneOf } from '../data/tones'
import { toneColors } from '../lib/colors'

/** How a word sounds, each syllable in the colour of its tone. */
export const Reading = ({ text }: { text: string }) => (
  <span lang="th-Latn" className="flex flex-wrap items-center gap-1">
    {text.split(' ').map((syllable, index) =>
      syllable === '/' ? (
        <span key={index}>/</span>
      ) : (
        <span key={index} className={`rounded-md px-1.5 py-0.5 leading-normal ${toneColors[toneOf(syllable)]}`}>
          {syllable}
        </span>
      ),
    )}
  </span>
)

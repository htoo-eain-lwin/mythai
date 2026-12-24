import type { ConsonantClass } from '../data/consonants'
import type { Tone } from '../data/tones'

/** The colour of each letter group, for a block and for text on white. */
export const classColors: Record<ConsonantClass, { block: string; text: string }> = {
  middle: { block: 'bg-middle text-white', text: 'text-middle' },
  high: { block: 'bg-high text-white', text: 'text-high' },
  low: { block: 'bg-low text-white', text: 'text-low' },
}

/** The colour of each tone, the same on every page. */
export const toneColors: Record<Tone, string> = {
  mid: 'bg-tone-mid text-white',
  low: 'bg-tone-low text-white',
  falling: 'bg-tone-falling text-white',
  high: 'bg-tone-high text-ink',
  rising: 'bg-tone-rising text-white',
}

import type { ConsonantClass } from '../data/consonants'
import type { Tone } from '../data/tones'

/** The colour of each letter group: for a block, for text on white, and for a panel that is only coloured on a wide screen. */
export const classColors: Record<ConsonantClass, { block: string; text: string; panel: string }> = {
  middle: { block: 'bg-middle text-white', text: 'text-middle', panel: 'sm:bg-middle sm:text-white' },
  high: { block: 'bg-high text-white', text: 'text-high', panel: 'sm:bg-high sm:text-white' },
  low: { block: 'bg-low text-white', text: 'text-low', panel: 'sm:bg-low sm:text-white' },
}

/** The colour of each tone, the same on every page. */
export const toneColors: Record<Tone, string> = {
  mid: 'bg-tone-mid text-white',
  low: 'bg-tone-low text-white',
  falling: 'bg-tone-falling text-white',
  high: 'bg-tone-high text-ink',
  rising: 'bg-tone-rising text-white',
}

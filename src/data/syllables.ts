import { classes, sampleLetter, type ConsonantClass } from './consonants'
import { marks, soundOf, toneAudio, tones, type Tone } from './tones'
import { groupTones, vowelAudio, vowels, type Vowel, type VowelGroup } from './vowels'

/** The vowels that take a letter, in the order of the table. */
export const vowelRows = (['long', 'short', 'extra'] as const).map((group) => ({ group, vowels: vowels.filter((vowel) => vowel.group === group) }))
type RowGroup = Exclude<VowelGroup, 'standalone'>

const { ek = '', tho = '', tri = '', chattawa = '' } = marks

const liveMarks: Record<ConsonantClass, Partial<Record<Tone, string>>> = {
  middle: { mid: '', low: ek, falling: tho, high: tri, rising: chattawa },
  high: { low: ek, falling: tho, rising: '' },
  low: { mid: '', falling: ek, high: tho },
}
/** A syllable that ends in a short vowel is dead, so without a mark it already has another tone. */
const deadMarks: typeof liveMarks = {
  middle: { low: '', falling: tho, high: tri, rising: chattawa },
  high: { low: '', falling: tho },
  low: { falling: ek, high: '' },
}
const marksFor: Record<RowGroup, typeof liveMarks> = { long: liveMarks, short: deadMarks, extra: liveMarks }

/** A letter with a vowel in a tone, or nothing when its group has no way to write that tone. The mark goes over the letter, after a vowel sign that sits above or below it: กี่, กู่, เกี่ย. */
export const spellSyllable = (letter: string, group: ConsonantClass, vowel: Vowel, tone: Tone) => {
  const mark = vowel.group === 'standalone' ? undefined : marksFor[vowel.group][group][tone]
  return mark === undefined ? undefined : vowel.pattern.replace(/-([\u0E31\u0E34-\u0E39]?)/, `${letter}$1${mark}`)
}

/** The recordings in public/audio/tones that are neither with า nor on the Vowels page. A new one is played once it is listed here. */
// prettier-ignore
const recorded = new Set([
  'ao-mid', 'boo-mid', 'bpai-mid', 'bpii-mid', 'bpuu-low', 'bpuu-mid', 'cheuu-falling', 'dtii-mid', 'dto-high', 'dtuu-falling',
  'dtuua-mid', 'du-low', 'duu-mid', 'fai-mid', 'hai-falling', 'huu-rising', 'jooe-mid', 'kaae-falling', 'kaae-low', 'khaae-falling',
  'khuu-falling', 'kii-low', 'la-high', 'lae-high', 'maae-falling', 'mai-falling', 'nii-high', 'phaaw-falling', 'rao-mid', 'ruu-mid',
  'sai-low', 'seuu-high', 'seuua-falling', 'sii-rising', 'tham-mid', 'thee-mid', 'theuu-rising', 'thii-falling', 'thuu-rising',
])

/** The recording of a syllable, or nothing when it has none yet. Letters that sound the same share it. */
export const syllableAudio = (letter: string, vowel: Vowel, tone: Tone) => {
  const sound = soundOf(letter)
  const slug = `${sound}${vowel.sound}-${tone}`
  if (vowel.sound === 'aa' || recorded.has(slug)) return toneAudio(slug)
  if (vowel.group === 'standalone') return undefined
  // The Vowels page has every vowel with ก, ข and ค, each in the tone it has without a mark.
  const { group } = vowel
  const sample = classes.find((id) => soundOf(sampleLetter[id]) === sound && groupTones[group][id] === tone)
  return sample && vowelAudio(vowel, sample)
}

/** Every recording in the table of one letter. */
export const letterSounds = (letter: string, group: ConsonantClass) =>
  vowelRows.flatMap((row) => row.vowels.flatMap((vowel) => tones.flatMap(({ tone }) => (spellSyllable(letter, group, vowel, tone) && syllableAudio(letter, vowel, tone)) || [])))

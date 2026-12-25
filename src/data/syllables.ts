import { type ConsonantClass } from './consonants'
import { soundOf, tones, type Tone } from './tones'
import { vowels, type Vowel } from './vowels'

/** The vowels of the table, in its order. The short ones are only on the Vowels page. */
export const vowelRows = (['long', 'extra'] as const).map((group) => ({ group, vowels: vowels.filter((vowel) => vowel.group === group) }))

/** The four tone marks: ◌่ ◌้ ◌๊ ◌๋ */
const [ek, tho, tri, chattawa] = ['\u0E48', '\u0E49', '\u0E4A', '\u0E4B']

/** How each group writes a tone with these vowels. */
const toneMarks: Record<ConsonantClass, Partial<Record<Tone, string>>> = {
  middle: { mid: '', low: ek, falling: tho, high: tri, rising: chattawa },
  high: { low: ek, falling: tho, rising: '' },
  low: { mid: '', falling: ek, high: tho },
}

/** A letter with a vowel in a tone, or nothing when its group has no way to write that tone. The mark goes over the letter, after a vowel sign that sits above or below it: กี่, กู่, เกี่ย. */
export const spellSyllable = (letter: string, group: ConsonantClass, vowel: Vowel, tone: Tone) => {
  const mark = toneMarks[group][tone]
  return mark === undefined ? undefined : vowel.pattern.replace(/-([\u0E31\u0E34-\u0E39]?)/, `${letter}$1${mark}`)
}

/** The recording of a syllable. Letters that sound the same share it, and so do ใ and ไ. */
export const syllableAudio = (letter: string, vowel: Vowel, tone: Tone) => `audio/syllables/${soundOf(letter)}${vowel.sound}-${tone}.mp3`

/** Every recording in the table of one letter. */
export const letterSounds = (letter: string, group: ConsonantClass) =>
  vowelRows.flatMap((row) => row.vowels.flatMap((vowel) => tones.flatMap(({ tone }) => (spellSyllable(letter, group, vowel, tone) ? syllableAudio(letter, vowel, tone) : []))))

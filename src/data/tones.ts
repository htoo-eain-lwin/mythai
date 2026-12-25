import { consonants, type ConsonantClass } from './consonants'
import type { Both } from './text'

export type Tone = 'mid' | 'low' | 'falling' | 'high' | 'rising'

export type ToneClip = {
  /** Names the audio file. */
  slug: string
  thai: string
  sound: string
  tone: Tone
  /** Left out when the syllable is not an everyday word. */
  meaning?: Both
  /** When the voice starts in the clip, and how long it lasts, in seconds. */
  start: number
  duration: number
}

const s = (
  thai: string,
  slug: string,
  sound: string,
  tone: Tone,
  meaning: [en: string, my: string] | null,
  start: number,
  duration: number,
): ToneClip => ({
  thai,
  slug,
  sound,
  tone,
  ...(meaning && { meaning: { en: meaning[0], my: meaning[1] } }),
  start,
  duration,
})

// prettier-ignore
const clips = {
  kaaMid: s('กา', 'kaa-mid', 'kaa', 'mid', ['crow', 'ကျီးကန်း'], 0.14, 0.51),
  kaaLow: s('ก่า', 'kaa-low', 'kaa', 'low', null, 0.14, 0.51),
  kaaFalling: s('ก้า', 'kaa-falling', 'kaa', 'falling', null, 0.13, 0.52),
  kaaHigh: s('ก๊า', 'kaa-high', 'kaa', 'high', null, 0.14, 0.59),
  kaaRising: s('ก๋า', 'kaa-rising', 'kaa', 'rising', null, 0.14, 0.47),
  khaaMid: s('คา', 'khaa-mid', 'khaa', 'mid', ['stuck', 'ညပ်နေတယ်'], 0.22, 0.64),
  khaaLow: s('ข่า', 'khaa-low', 'khaa', 'low', ['galangal', 'ပတဲကော'], 0.25, 0.65),
  khaaFalling: s('ค่า', 'khaa-falling', 'khaa', 'falling', ['value', 'တန်ဖိုး'], 0.27, 0.65),
  khaaHigh: s('ค้า', 'khaa-high', 'khaa', 'high', ['to trade', 'ရောင်းဝယ်တယ်'], 0.24, 0.59),
  khaaRising: s('ขา', 'khaa-rising', 'khaa', 'rising', ['leg', 'ခြေထောက်'], 0.24, 0.62),
}

/** In the order Thai counts them. Each tone has the same syllable twice: once with ก, where only the mark changes, and once as an everyday word with ข or ค, which sound the same. */
export const tones: { tone: Tone; practice: ToneClip; word: ToneClip }[] = [
  { tone: 'mid', practice: clips.kaaMid, word: clips.khaaMid },
  { tone: 'low', practice: clips.kaaLow, word: clips.khaaLow },
  { tone: 'falling', practice: clips.kaaFalling, word: clips.khaaFalling },
  { tone: 'high', practice: clips.kaaHigh, word: clips.khaaHigh },
  { tone: 'rising', practice: clips.kaaRising, word: clips.khaaRising },
]

export const toneAudio = (slug: string) => `audio/syllables/${slug}.mp3`

/** The marks over a reading: khaa, khàa, khâa, kháa, khǎa. */
const accents: Record<Tone, string> = { mid: '', low: '\u0300', falling: '\u0302', high: '\u0301', rising: '\u030c' }
export const readingOf = ({ sound, tone }: ToneClip) => sound.replace('a', `a${accents[tone]}`).normalize()
/** The tone that the mark on a syllable of a reading stands for. */
export const toneOf = (syllable: string): Tone => tones.find(({ tone }) => accents[tone] && syllable.normalize('NFD').includes(accents[tone]))?.tone ?? 'mid'

/** How each letter sounds at the start of a syllable. Letters on one line sound the same, so they share recordings. */
const initialSounds: Record<string, string> = {
  k: 'ก',
  j: 'จ',
  d: 'ดฎ',
  dt: 'ตฏ',
  b: 'บ',
  bp: 'ป',
  '': 'อ',
  kh: 'ขฃคฅฆ',
  ch: 'ฉชฌ',
  th: 'ถฐทธฑฒ',
  ph: 'ผพภ',
  f: 'ฝฟ',
  s: 'สศษซ',
  h: 'หฮ',
  ng: 'ง',
  n: 'นณ',
  m: 'ม',
  y: 'ยญ',
  r: 'ร',
  l: 'ลฬ',
  w: 'ว',
}
export const soundOf = (letter: string) => Object.keys(initialSounds).find((sound) => initialSounds[sound].includes(letter)) ?? ''

/** The everyday letters of a group, one for each sound. The rare ones, such as ฒ, sound like one of these. ฮ is rare too, though only ห is close to it. */
export const commonLetters = (group: ConsonantClass) =>
  Object.values(initialSounds).flatMap((letters) => [...letters].find((letter) => letter !== 'ฮ' && consonants.some((consonant) => consonant.letter === letter && consonant.class === group)) ?? [])

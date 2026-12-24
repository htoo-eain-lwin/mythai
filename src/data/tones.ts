import { consonants, type ConsonantClass } from './consonants'
import type { Tone } from './vowels'

export type ToneClip = {
  /** Names the audio file. */
  slug: string
  thai: string
  sound: string
  tone: Tone
  /** Left out when the syllable is not an everyday word. */
  meaning?: { en: string; my: string }
  /** When the voice starts in the clip, and how long it lasts, in seconds. */
  start: number
  duration: number
  /** The pitch measured in this clip at even steps, in semitones from the middle of the speaker's voice. */
  pitch: number[]
}

const s = (
  thai: string,
  slug: string,
  sound: string,
  tone: Tone,
  meaning: [en: string, my: string] | null,
  start: number,
  duration: number,
  pitch: number[],
): ToneClip => ({
  thai,
  slug,
  sound,
  tone,
  ...(meaning && { meaning: { en: meaning[0], my: meaning[1] } }),
  start,
  duration,
  pitch,
})

// prettier-ignore
const clips = {
  kaaMid: s('กา', 'kaa-mid', 'kaa', 'mid', ['crow', 'ကျီးကန်း'], 0.13, 0.39, [1.7, 1.3, 0.9, 0.3, -0.5, -0.9, -1.3, -1.6, -2.1, -2.2]),
  kaaLow: s('ก่า', 'kaa-low', 'kaa', 'low', null, 0.13, 0.34, [0.4, -0.2, -0.8, -1.4, -2.3, -2.8, -3.6, -3.9, -4.4, -5.2]),
  kaaFalling: s('ก้า', 'kaa-falling', 'kaa', 'falling', null, 0.13, 0.33, [4.0, 3.8, 3.7, 3.4, 3.4, 3.5, 3.4, 1.7, -2.0, -5.3]),
  kaaHigh: s('ก๊า', 'kaa-high', 'kaa', 'high', null, 0.12, 0.38, [1.3, 0.1, -0.4, -0.9, -1.6, -1.8, -1.3, 0.1, 2.2, 2.8]),
  kaaRising: s('ก๋า', 'kaa-rising', 'kaa', 'rising', null, 0.14, 0.44, [-0.3, -1.6, -2.8, -3.8, -4.4, -4.5, -4.6, -4.1, -1.7, 1.7]),
  khaaMid: s('คา', 'khaa-mid', 'khaa', 'mid', ['stuck', 'ညပ်နေတယ်'], 0.2, 0.36, [2.3, 1.5, 0.9, 0.4, -0.4, -1.1, -1.8, -2.4, -3.2, -3.4]),
  khaaLow: s('ข่า', 'khaa-low', 'khaa', 'low', ['galangal', 'ပတဲကော'], 0.19, 0.33, [2.0, 1.3, 0.6, 0.1, -0.7, -1.6, -2.4, -3.5, -4.2, -5.2]),
  khaaFalling: s('ค่า', 'khaa-falling', 'khaa', 'falling', ['value', 'တန်ဖိုး'], 0.2, 0.33, [3.9, 3.6, 3.3, 3.1, 3.0, 3.0, 2.7, 1.0, -2.0, -5.1]),
  khaaFallingHighClass: s('ข้า', 'khaa-falling-high-class', 'khaa', 'falling', ['servant', 'အစေခံ'], 0.2, 0.33, [4.0, 3.4, 3.3, 3.0, 3.0, 3.0, 2.6, 0.7, -2.2, -5.2]),
  khaaHigh: s('ค้า', 'khaa-high', 'khaa', 'high', ['to trade', 'ရောင်းဝယ်တယ်'], 0.2, 0.36, [1.8, 0.9, -0.3, -0.8, -1.6, -2.3, -2.2, -1.0, 1.5, 2.1]),
  khaaRising: s('ขา', 'khaa-rising', 'khaa', 'rising', ['leg', 'ခြေထောက်'], 0.19, 0.41, [1.8, -0.1, -2.0, -3.2, -3.8, -4.0, -3.4, -1.1, 1.6, 1.0]),
  kat: s('กัด', 'kat', 'kat', 'low', ['to bite', 'ကိုက်တယ်'], 0.13, 0.11, [0.5, 0.1, -0.4, -1.3, -1.9, -3.1, -4.3, -5.0, -5.8, -6.4]),
  kaat: s('กาด', 'kaat', 'kaat', 'low', ['from ผักกาด (cabbage)', 'ผักกาด (မုန်ညင်း) ထဲက စာလုံး'], 0.12, 0.25, [1.3, 0.9, 0.4, -0.1, -0.9, -1.6, -2.7, -3.7, -5.8, -6.5]),
  khatHighClass: s('ขัด', 'khat-high-class', 'khat', 'low', ['to scrub', 'တိုက်ချွတ်တယ်'], 0.18, 0.11, [1.5, 1.1, 0.7, -0.4, -1.3, -2.6, -3.2, -4.0, -4.7, -5.1]),
  khaatHighClass: s('ขาด', 'khaat-high-class', 'khaat', 'low', ['torn', 'စုတ်ပြဲတယ်'], 0.2, 0.26, [2.0, 1.4, 0.7, -0.1, -0.7, -1.7, -2.8, -4.5, -6.0, -6.4]),
  khatLowClass: s('คัด', 'khat-low-class', 'khat', 'high', ['to select', 'ရွေးထုတ်တယ်'], 0.19, 0.14, [1.9, 1.6, 0.9, 0.3, -0.2, -0.5, -0.4, -0.2, 0.1, 0.1]),
  khaatLowClass: s('คาด', 'khaat-low-class', 'khaat', 'falling', ['to expect', 'ခန့်မှန်းတယ်'], 0.21, 0.3, [4.2, 4.0, 3.9, 3.7, 3.7, 3.5, 3.1, 0.9, -3.3, -5.3]),
}

/** In the order Thai counts them. Each tone has the same syllable twice: once with ก, once as a real word with ข or ค. */
export const tones: { tone: Tone; practice: ToneClip; word: ToneClip }[] = [
  { tone: 'mid', practice: clips.kaaMid, word: clips.khaaMid },
  { tone: 'low', practice: clips.kaaLow, word: clips.khaaLow },
  { tone: 'falling', practice: clips.kaaFalling, word: clips.khaaFalling },
  { tone: 'high', practice: clips.kaaHigh, word: clips.khaaHigh },
  { tone: 'rising', practice: clips.kaaRising, word: clips.khaaRising },
]

export type Spelling = 'live' | 'deadShort' | 'deadLong' | 'ek' | 'tho' | 'tri' | 'chattawa'

export const unmarked: Spelling[] = ['live', 'deadShort', 'deadLong']
export const marked: Spelling[] = ['ek', 'tho', 'tri', 'chattawa']
export const marks: Partial<Record<Spelling, string>> = { ek: '่', tho: '้', tri: '๊', chattawa: '๋' }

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

/** The letters of a group by how they sound, the everyday letter first: ท ธ ฑ ฒ. */
export const soundsIn = (group: ConsonantClass) => {
  const letters = consonants.filter((consonant) => consonant.class === group).map(({ letter }) => letter)
  return [...new Set(letters.map(soundOf))].map((sound) => ({ sound, letters: [...initialSounds[sound]].filter((letter) => letters.includes(letter)) }))
}

const highLetters: Record<string, string> = { kh: 'ข', ch: 'ฉ', th: 'ถ', ph: 'ผ', f: 'ฝ', s: 'ส', h: 'ห' }
const lowLetters: Record<string, string> = { kh: 'ค', ch: 'ช', th: 'ท', ph: 'พ', f: 'ฟ', s: 'ซ', h: 'ฮ' }

const ownMarks: Record<ConsonantClass, Partial<Record<Tone, string>>> = {
  middle: { mid: '', low: '่', falling: '้', high: '๊', rising: '๋' },
  high: { low: '่', falling: '้', rising: '' },
  low: { mid: '', falling: '่', high: '้' },
}

/**
 * How a letter with า is written in a tone. The ข and ค groups cannot make every tone. For the others Thai writes the
 * letter of the same sound from the other group or, when there is none, puts a silent ห in front: ม gives หมา.
 */
export const spellTone = (letter: string, group: ConsonantClass, tone: Tone): { thai: string; borrowed: boolean } => {
  const mark = ownMarks[group][tone]
  if (mark !== undefined) return { thai: `${letter}${mark}า`, borrowed: false }
  const sound = soundOf(letter)
  return group === 'high'
    ? { thai: `${lowLetters[sound]}${ownMarks.low[tone]}า`, borrowed: true }
    : { thai: `${highLetters[sound] ?? `ห${letter}`}${ownMarks.high[tone]}า`, borrowed: true }
}

/** The tone rules, each with a syllable that follows it. Only middle class letters take ๊ and ๋. */
export const toneRules: Record<ConsonantClass, Partial<Record<Spelling, ToneClip>>> = {
  middle: {
    live: clips.kaaMid,
    deadShort: clips.kat,
    deadLong: clips.kaat,
    ek: clips.kaaLow,
    tho: clips.kaaFalling,
    tri: clips.kaaHigh,
    chattawa: clips.kaaRising,
  },
  high: {
    live: clips.khaaRising,
    deadShort: clips.khatHighClass,
    deadLong: clips.khaatHighClass,
    ek: clips.khaaLow,
    tho: clips.khaaFallingHighClass,
  },
  low: {
    live: clips.khaaMid,
    deadShort: clips.khatLowClass,
    deadLong: clips.khaatLowClass,
    ek: clips.khaaFalling,
    tho: clips.khaaHigh,
  },
}

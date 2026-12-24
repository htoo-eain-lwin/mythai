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
  kaaMid: s('กา', 'kaa-mid', 'kaa', 'mid', ['crow', 'ကျီးကန်း'], 0.13, 0.39),
  kaaLow: s('ก่า', 'kaa-low', 'kaa', 'low', null, 0.13, 0.34),
  kaaFalling: s('ก้า', 'kaa-falling', 'kaa', 'falling', null, 0.13, 0.33),
  kaaHigh: s('ก๊า', 'kaa-high', 'kaa', 'high', null, 0.12, 0.38),
  kaaRising: s('ก๋า', 'kaa-rising', 'kaa', 'rising', null, 0.14, 0.44),
  khaaMid: s('คา', 'khaa-mid', 'khaa', 'mid', ['stuck', 'ညပ်နေတယ်'], 0.2, 0.36),
  khaaLow: s('ข่า', 'khaa-low', 'khaa', 'low', ['galangal', 'ပတဲကော'], 0.19, 0.33),
  khaaFalling: s('ค่า', 'khaa-falling', 'khaa', 'falling', ['value', 'တန်ဖိုး'], 0.2, 0.33),
  khaaFallingHighClass: s('ข้า', 'khaa-falling-high-class', 'khaa', 'falling', ['servant', 'အစေခံ'], 0.2, 0.33),
  khaaHigh: s('ค้า', 'khaa-high', 'khaa', 'high', ['to trade', 'ရောင်းဝယ်တယ်'], 0.2, 0.36),
  khaaRising: s('ขา', 'khaa-rising', 'khaa', 'rising', ['leg', 'ခြေထောက်'], 0.19, 0.41),
  kat: s('กัด', 'kat', 'kat', 'low', ['to bite', 'ကိုက်တယ်'], 0.13, 0.11),
  kaat: s('กาด', 'kaat', 'kaat', 'low', ['from ผักกาด (cabbage)', 'ผักกาด (မုန်ညင်း) ထဲက စာလုံး'], 0.12, 0.25),
  khatHighClass: s('ขัด', 'khat-high-class', 'khat', 'low', ['to scrub', 'တိုက်ချွတ်တယ်'], 0.18, 0.11),
  khaatHighClass: s('ขาด', 'khaat-high-class', 'khaat', 'low', ['torn', 'စုတ်ပြဲတယ်'], 0.2, 0.26),
  khatLowClass: s('คัด', 'khat-low-class', 'khat', 'high', ['to select', 'ရွေးထုတ်တယ်'], 0.19, 0.14),
  khaatLowClass: s('คาด', 'khaat-low-class', 'khaat', 'falling', ['to expect', 'ခန့်မှန်းတယ်'], 0.21, 0.3),
}

/** In the order Thai counts them. Each tone has the same syllable twice: once with ก, where only the mark changes, and once as an everyday word with ข or ค, which sound the same. */
export const tones: { tone: Tone; practice: ToneClip; word: ToneClip }[] = [
  { tone: 'mid', practice: clips.kaaMid, word: clips.khaaMid },
  { tone: 'low', practice: clips.kaaLow, word: clips.khaaLow },
  { tone: 'falling', practice: clips.kaaFalling, word: clips.khaaFalling },
  { tone: 'high', practice: clips.kaaHigh, word: clips.khaaHigh },
  { tone: 'rising', practice: clips.kaaRising, word: clips.khaaRising },
]

export const toneAudio = (slug: string) => `audio/tones/${slug}.mp3`

/** The marks over a reading: khaa, khàa, khâa, kháa, khǎa. */
const accents: Record<Tone, string> = { mid: '', low: '\u0300', falling: '\u0302', high: '\u0301', rising: '\u030c' }
export const readingOf = ({ sound, tone }: ToneClip) => sound.replace('a', `a${accents[tone]}`).normalize()
/** The tone that the mark on a syllable of a reading stands for. */
export const toneOf = (syllable: string): Tone => tones.find(({ tone }) => accents[tone] && syllable.normalize('NFD').includes(accents[tone]))?.tone ?? 'mid'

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
const soundOf = (letter: string) => Object.keys(initialSounds).find((sound) => initialSounds[sound].includes(letter)) ?? ''

/** The letters of a group by how they sound, the everyday letter first: ท ธ ฑ ฒ. */
export const soundsIn = (group: ConsonantClass) => {
  const letters = consonants.filter((consonant) => consonant.class === group).map(({ letter }) => letter)
  return [...new Set(letters.map(soundOf))].map((sound) => ({ sound, letters: [...initialSounds[sound]].filter((letter) => letters.includes(letter)) }))
}

/** The recording of a sound with า, such as khaa-low. */
export const syllableSlug = (sound: string, tone: Tone) => `${sound}aa-${tone}`

const ownMarks: Record<ConsonantClass, Partial<Record<Tone, string>>> = {
  middle: { mid: '', low: '่', falling: '้', high: '๊', rising: '๋' },
  high: { low: '่', falling: '้', rising: '' },
  low: { mid: '', falling: '่', high: '้' },
}

/** A letter with า in a tone, or nothing when its group has no way to write that tone. */
export const spellTone = (letter: string, group: ConsonantClass, tone: Tone) => {
  const mark = ownMarks[group][tone]
  return mark === undefined ? undefined : `${letter}${mark}า`
}

/** The tone rules, each with a syllable that follows it. Only middle class letters take ๊ and ๋. */
export const toneRules: Record<ConsonantClass, { live: ToneClip } & Partial<Record<Spelling, ToneClip>>> = {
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

import { classes, letterAudio, ordered } from '../data/consonants'
import { toneAudio, tones } from '../data/tones'
import { vowelAudio, vowels } from '../data/vowels'

/** The sounds of a page. The letter table on the Tones page and the topics on the Lessons page fetch their own, because all of them would be too many. */
const soundsOn = (path: string): string[] => {
  switch (path) {
    case '/consonants':
    case '/write':
      return ordered.map(letterAudio)
    case '/vowels':
      return vowels.flatMap((vowel) => classes.map((id) => vowelAudio(vowel, id)))
    case '/tones':
      return tones.flatMap(({ practice, word }) => [practice.slug, word.slug]).map(toneAudio)
    default:
      return []
  }
}

const asked = new Set<string>()
const ready = new Map<string, string>()

const load = async (src: string) => {
  asked.add(src)
  try {
    const response = await fetch(import.meta.env.BASE_URL + src, { priority: 'low', signal: AbortSignal.timeout(30_000) })
    if (!response.ok) throw new Error(`${response.status} for ${src}`)
    ready.set(src, URL.createObjectURL(await response.blob()))
  } catch {
    // The sound is then fetched when it is tapped; a later visit to the page tries again.
    asked.delete(src)
  }
}

/** Sounds still to fetch. Those of a page that is opened later go to the front. */
const queue: string[] = []
let lanes = 0

const runLane = async () => {
  while (queue.length > 0) {
    const src = queue.shift()!
    if (!asked.has(src)) await load(src)
  }
  lanes--
}

/** The browser asks for the fonts when it first draws the page. Anything else fetched ahead would share the connection with them and make the text late. */
export const fontsReady = async () => {
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
  await document.fonts.ready
}

/** Few enough that a sound that is tapped before it is here still comes quickly. */
const mostLanes = 3

/** Set by people who pay for their data. Not every browser has it. */
const isSavingData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

/** Fetches sounds ahead of time, a few at once, so that a tap plays without waiting for the network. */
export const preload = async (sounds: string[]) => {
  if (isSavingData()) return
  await fontsReady()
  queue.unshift(...new Set(sounds.filter((src) => !asked.has(src))))
  for (; lanes < mostLanes && queue.length > 0; lanes++) void runLane()
}

export const preloadPage = (path: string) => preload(soundsOn(path))

/** Where to play a sound from: memory once it has loaded, the site until then. */
export const soundUrl = (src: string) => ready.get(src.split('#')[0]) ?? import.meta.env.BASE_URL + src

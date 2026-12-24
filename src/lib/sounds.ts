import { classes, letterAudio, ordered } from '../data/consonants'
import { dayOf, loadLesson, topicsOf } from '../data/lessons'
import { soundsIn, spellTone, syllableSlug, toneAudio, toneRules, tones } from '../data/tones'
import { vowelAudio, vowels } from '../data/vowels'

/** Every sound a page can play. */
const soundsOn = async (path: string, lessonId: string | null): Promise<string[]> => {
  switch (path) {
    case '/consonants':
    case '/write':
      return ordered.map(letterAudio)
    case '/vowels':
      return vowels.flatMap((vowel) => classes.map((id) => vowelAudio(vowel, id)))
    case '/tones':
      return [
        ...tones.flatMap(({ practice, word }) => [practice.slug, word.slug]),
        ...classes.flatMap((id) => soundsIn(id).flatMap(({ sound, letters: [letter] }) => tones.filter(({ tone }) => spellTone(letter, id, tone)).map(({ tone }) => syllableSlug(sound, tone)))),
        ...classes.flatMap((id) => Object.values(toneRules[id]).map(({ slug }) => slug)),
      ].map(toneAudio)
    case '/lessons': {
      const lesson = await loadLesson(dayOf(lessonId))
      return topicsOf(lesson).flatMap(({ cards }) => cards.flatMap(({ audio }) => audio ?? []))
    }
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

/** The browser asks for the fonts when it first draws the page. Sounds would share the connection with them and make the text late. */
const fontsReady = async () => {
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
  await document.fonts.ready
}

/** Fetches a page's sounds ahead of time, a few at once, so that a tap plays without waiting for the network. */
export const preloadSounds = async (path: string, lessonId: string | null) => {
  // If a lesson does not arrive, its page says so.
  const [sounds] = await Promise.all([soundsOn(path, lessonId).catch(() => []), fontsReady()])
  queue.unshift(...new Set(sounds.filter((src) => !asked.has(src))))
  for (; lanes < 8 && queue.length > 0; lanes++) void runLane()
}

/** Where to play a sound from: memory once it has loaded, the site until then. */
export const soundUrl = (src: string) => ready.get(src.split('#')[0]) ?? import.meta.env.BASE_URL + src

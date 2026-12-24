import { consonants } from '../data/consonants'
import { dayOf, loadLesson, topicsOf } from '../data/lessons'
import { soundsIn, spellTone, toneRules, tones } from '../data/tones'
import { vowels } from '../data/vowels'

const groups = ['middle', 'high', 'low'] as const

/** Every sound a page can play. */
const soundsOn = async (path: string, lessonId: string | null): Promise<string[]> => {
  switch (path) {
    case '/consonants':
      return consonants.map(({ slug }) => `audio/consonants/${slug}.mp3`)
    case '/vowels':
      return vowels.flatMap(({ slug, group }) => (group === 'standalone' ? [`audio/vowels/${slug}.mp3`] : groups.map((id) => `audio/vowels/${id}/${slug}.mp3`)))
    case '/tones':
      return [
        ...tones.flatMap(({ practice, word }) => [practice.slug, word.slug]),
        ...groups.flatMap((id) => soundsIn(id).flatMap(({ sound, letters: [letter] }) => tones.filter(({ tone }) => spellTone(letter, id, tone)).map(({ tone }) => `${sound}aa-${tone}`))),
        ...groups.flatMap((id) => Object.values(toneRules[id]).map(({ slug }) => slug)),
      ].map((slug) => `audio/tones/${slug}.mp3`)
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
    const response = await fetch(import.meta.env.BASE_URL + src, { priority: 'low' })
    if (!response.ok) throw new Error(`${response.status} for ${src}`)
    ready.set(src, URL.createObjectURL(await response.blob()))
  } catch {
    // The sound is then fetched when it is tapped; a later visit to the page tries again.
    asked.delete(src)
  }
}

/** Fetches a page's sounds ahead of time, a few at once, so that a tap plays without waiting for the network. */
export const preloadSounds = async (path: string, lessonId: string | null) => {
  // If a lesson does not arrive, its page says so.
  const sounds = await soundsOn(path, lessonId).catch(() => [])
  const queue = [...new Set(sounds)].filter((src) => !asked.has(src))
  const next = async (): Promise<void> => {
    const src = queue.shift()
    if (!src) return
    if (!asked.has(src)) await load(src)
    return next()
  }
  for (let lane = 0; lane < 8; lane++) void next()
}

/** Where to play a sound from: memory once it has loaded, the site until then. */
export const soundUrl = (src: string) => ready.get(src.split('#')[0]) ?? import.meta.env.BASE_URL + src

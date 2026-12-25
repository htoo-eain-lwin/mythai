import { allCards, type Card } from '../data/lessons'

/** The way a reading is typed on an ordinary keyboard: "mây dâay" is found by "may day" and by "mai dai". */
const plain = (reading: string) =>
  reading
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('ɔ', 'o')
    .replaceAll('ə', 'o')
    .replaceAll('ɛ', 'e')
    .replaceAll('ɨ', 'u')
    .replaceAll('ai', 'ay')
    .replaceAll('ao', 'aw')
    .replace(/(.)\1+/g, '$1')

/** English without punctuation, so that "stir fry" also finds "stir-fry". */
const letters = (english: string) => english.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const index = allCards.map((card) => {
  const syllables = (card.reading ?? '').split(' ')
  return {
    card,
    english: letters(card.meaning.en),
    // The reading from each of its syllables on, so that a search has to start where a syllable does.
    readings: syllables.map((_, start) => plain(syllables.slice(start).join(''))),
  }
})

/** Finds words by their Thai spelling, reading or meaning. The closest matches come first. */
export const search = (text: string): Card[] => {
  const wanted = text.trim().toLowerCase()
  if (!wanted) return []
  const reading = plain(wanted.replaceAll(' ', ''))
  const inEnglish = letters(wanted)

  const rank = ({ card, english, readings }: (typeof index)[number]) => {
    if (card.thai === wanted || (inEnglish && english === inEnglish) || card.meaning.my === wanted) return 0
    if (card.thai.startsWith(wanted) || readings[0] === reading || (inEnglish && ` ${english}`.includes(` ${inEnglish}`))) return 1
    if (card.thai.includes(wanted) || card.meaning.my.includes(wanted)) return 2
    return /[a-z]/.test(reading) && readings.some((part) => part.startsWith(reading)) ? 3 : null
  }

  return index
    .flatMap((entry) => {
      const place = rank(entry)
      return place === null ? [] : [{ card: entry.card, place }]
    })
    .toSorted((a, b) => a.place - b.place || a.card.thai.length - b.card.thai.length)
    .map(({ card }) => card)
}

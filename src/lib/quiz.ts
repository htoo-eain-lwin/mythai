import { allCards, type Card } from '../data/lessons'

export const shuffled = <Item>(items: Item[]) => {
  const mixed = [...items]
  for (let last = mixed.length - 1; last > 0; last--) {
    const other = Math.floor(Math.random() * (last + 1))
    ;[mixed[last], mixed[other]] = [mixed[other], mixed[last]]
  }
  return mixed
}

/** The separate meanings of a word: "to look, to watch" has two. */
const meaningsOf = ({ meaning }: Card) =>
  [meaning.en, meaning.my].flatMap((text) =>
    text
      .toLowerCase()
      .replace(/\(.*?\)/g, '')
      .split(/[,;/၊]/)
      .map((part) => part.replace(/^\s*to |[?.။]/g, '').trim())
      .filter(Boolean),
  )

/** The right meaning among three wrong ones, preferably of words that are taught together. Words that share a meaning are never both offered. */
export const answersFor = (card: Card, nearby: Card[]): Card[] => {
  const answers = [card]
  const taken = new Set(meaningsOf(card))
  for (const other of [...shuffled(nearby), ...shuffled(allCards)]) {
    if (answers.length === 4) break
    const meanings = meaningsOf(other)
    if (meanings.some((meaning) => taken.has(meaning))) continue
    answers.push(other)
    meanings.forEach((meaning) => taken.add(meaning))
  }
  return shuffled(answers)
}

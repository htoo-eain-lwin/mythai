import strokeData from '../data/strokes.json'

export type Point = [x: number, y: number]
export type Stroke = Point[]
/** What a letter drawn from memory came out as. `other` is a letter it looks more like. */
export type Verdict = { result: 'right' } | { result: 'order' | 'loop' } | { result: 'shape'; other?: string }

type Shape = {
  /** Where the top and the bottom of a plain letter sit. */
  lines: [top: number, base: number]
  /** In writing order, each from where the pen starts. The points are evenly spaced. */
  strokes: Stroke[]
}

/** The width and height of the square that letters are drawn in. */
export const boxSize = 1000
/** The distance between two points of a stroke. */
export const spacing = 10

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const between = (a: Point, b: Point, part: number): Point => [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]

/** Puts points a fixed distance apart along a line. */
export const spread = (line: Stroke, gap: number): Stroke => {
  const points = [line[0]]
  let left = gap
  for (let i = 1; i < line.length; i++) {
    const length = distance(line[i - 1], line[i])
    let at = left
    for (; at <= length; at += gap) points.push(between(line[i - 1], line[i], at / length))
    left = at - length
  }
  if (distance(points[points.length - 1], line[line.length - 1]) > gap / 10) points.push(line[line.length - 1])
  return points
}

const pairs = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i): Point => [flat[i * 2], flat[i * 2 + 1]])

/** How each consonant is written. */
export const shapes: Record<string, Shape> = Object.fromEntries(
  Object.entries(strokeData).map(([letter, { lines, strokes }]) => [letter, { lines: [lines[0], lines[1]], strokes: strokes.map((flat) => spread(pairs(flat), spacing)) }]),
)

export const lengthOf = (strokes: Stroke[]) => strokes.reduce((sum, line) => sum + line.slice(1).reduce((length, point, i) => length + distance(line[i], point), 0), 0)

const pointCount = 96

/** The same number of points for every drawing, stretched to fill a square, so that only the shape and the order count. */
const normalise = (strokes: Stroke[]): Stroke => {
  const gap = lengthOf(strokes) / pointCount
  const points = strokes.flatMap((line) => spread(line, gap))
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top]
  // A line that is nearly straight stays straight.
  const least = Math.max(width, height, 1) * 0.3
  return points.map(([x, y]) => [(x - left) / Math.max(width, least), (y - top) / Math.max(height, least)])
}

/** The average gap between two drawings that are followed from start to end (dynamic time warping). */
const orderGap = (a: Stroke, b: Stroke) => {
  const reach = 16
  let row = new Array<number>(b.length + 1).fill(Infinity)
  row[0] = 0
  for (let i = 1; i <= a.length; i++) {
    const next = new Array<number>(b.length + 1).fill(Infinity)
    const middle = Math.round((i * b.length) / a.length)
    for (let j = Math.max(1, middle - reach); j <= Math.min(b.length, middle + reach); j++) {
      next[j] = distance(a[i - 1], b[j - 1]) + Math.min(row[j - 1], row[j], next[j - 1])
    }
    row = next
  }
  return row[b.length] / Math.max(a.length, b.length)
}

const oneWayGap = (a: Stroke, b: Stroke) => a.reduce((sum, point) => sum + Math.min(...b.map((other) => distance(point, other))), 0) / a.length
/** The average gap between two drawings, whatever order they were drawn in. */
const shapeGap = (a: Stroke, b: Stroke) => Math.max(oneWayGap(a, b), oneWayGap(b, a))

const models = Object.entries(shapes).map(([letter, { strokes }]) => ({ letter, points: normalise(strokes) }))

/** Where the first loop of a line closes, counted in points. Only ก and ธ start without one. */
const loopEnd = (line: Stroke) => {
  const away = line.findIndex((point) => distance(point, line[0]) > spacing * 6)
  return line.findIndex((point, i) => i > away && i < 80 && distance(point, line[0]) < spacing * 4.5)
}

/** Above zero for a line that turns clockwise, below zero for the other way round. */
const turn = (line: Stroke) => line.reduce((sum, [x, y], i) => sum + (x * line[(i + 1) % line.length][1] - line[(i + 1) % line.length][0] * y), 0) / 2

const startsLoopBackwards = (drawn: Stroke[], letter: string) => {
  const model = shapes[letter].strokes
  const end = loopEnd(model[0])
  if (end < 0) return false
  const loop = turn(model[0].slice(0, end + 1))
  // The same share of the drawing. A loop that is hardly there is not judged.
  const line = drawn.flatMap((part) => spread(part, spacing))
  const own = turn(line.slice(0, Math.round((line.length * end) / model.flat().length)))
  return own * loop < 0 && Math.abs(own) > Math.abs(loop) * 0.3
}

/** Compares a drawing with a letter. It is forgiving about size, slant and shaky lines. */
export const judge = (drawn: Stroke[], letter: string): Verdict => {
  const points = normalise(drawn)
  const target = models.find((model) => model.letter === letter)!.points
  const gap = orderGap(points, target)
  // Some letters differ in one small notch, so another letter has to fit much better before it counts.
  const [closest] = models.map((model) => ({ letter: model.letter, gap: orderGap(points, model.points) })).sort((a, b) => a.gap - b.gap)
  if (closest.letter !== letter && gap > 0.045 && closest.gap < Math.min(gap * 0.6, 0.09)) return { result: 'shape', other: closest.letter }
  if (gap > 0.13) return { result: shapeGap(points, target) < 0.08 ? 'order' : 'shape' }
  return startsLoopBackwards(drawn, letter) ? { result: 'loop' } : { result: 'right' }
}

/** How far the finger may be from the line. */
const reach = 85
/** How far ahead on the line the finger may jump, in points. Short enough that a loop cannot be skipped. */
const lookAhead = 16

/** How far a letter has been traced: which line, and which point of it. */
export type Trace = { stroke: number; at: number; isLost: boolean }
export const traceStart: Trace = { stroke: 0, at: 0, isLost: false }

/** Moves along the line as far as the finger got. */
export const follow = (strokes: Stroke[], trace: Trace, finger: Point): Trace => {
  const line = strokes[trace.stroke]
  let best = trace.at
  let gap = Infinity
  for (let i = trace.at; i <= Math.min(trace.at + lookAhead, line.length - 1); i++) {
    const away = Math.hypot(line[i][0] - finger[0], line[i][1] - finger[1])
    if (away < gap - 0.5) [best, gap] = [i, away]
  }
  return gap > reach ? { ...trace, isLost: true } : { ...trace, at: best, isLost: false }
}

/** Whether the finger got to the end of its line. People lift it a little early. */
export const isLineDone = (strokes: Stroke[], { stroke, at }: Trace) => at >= strokes[stroke].length - Math.min(8, strokes[stroke].length / 3)

import strokeData from '../data/strokes.json'

export type Point = [x: number, y: number]
export type Stroke = Point[]
/**
 * What a letter drawn from memory came out as. `other` is a letter it looks more like. `missing` is a part of the letter
 * that was left out or written another way, and `extra` is a part of the drawing that does not belong to the letter.
 */
export type Verdict = { result: 'right' | 'order' | 'loop' } | { result: 'shape'; other?: string } | { result: 'missing' | 'extra'; part: Stroke }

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

/** A point of a drawing: where it is after stretching, which way the line goes there, and where it was drawn. */
type Step = { x: number; y: number; dx: number; dy: number; line: number; drawn: Point }

/** The same number of points for every drawing, stretched to fill a square, so that only the shape and the order count. */
const normalise = (strokes: Stroke[]): Step[] => {
  const gap = lengthOf(strokes) / pointCount
  const lines = strokes.map((line) => spread(line, gap))
  const points = lines.flat()
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  const [width, height] = [Math.max(...xs) - left, Math.max(...ys) - top]
  // A line that is nearly straight stays straight.
  const least = Math.max(width, height, 1) * 0.3
  return lines.flatMap((line, number) =>
    line.map((point, i) => {
      const [from, to] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]]
      const length = distance(from, to) || 1
      return { x: (point[0] - left) / Math.max(width, least), y: (point[1] - top) / Math.max(height, least), dx: (to[0] - from[0]) / length, dy: (to[1] - from[1]) / length, line: number, drawn: point }
    }),
  )
}

const away = (a: Step, b: Step) => Math.hypot(a.x - b.x, a.y - b.y)
/** 0 when two lines go the same way, 1 when they go opposite ways. */
const turned = (a: Step, b: Step) => (1 - a.dx * b.dx - a.dy * b.dy) / 2

/** How much the direction counts next to the distance. */
const turnWeight = 0.6
/** How many points in a row have to go the wrong way before a part counts as missing. */
const partLength = 5

/** The stretch of points that fits worst. */
const worstPart = (misfits: number[]) => {
  let worst = { misfit: 0, from: 0 }
  for (let from = 0; from + partLength <= misfits.length; from++) {
    const misfit = misfits.slice(from, from + partLength).reduce((sum, value) => sum + value, 0) / partLength
    if (misfit > worst.misfit) worst = { misfit, from }
  }
  return worst
}

/** Follows two drawings from start to end (dynamic time warping) and tells how far apart they are, overall and at the worst place. */
const compare = (a: Step[], b: Step[]) => {
  const reach = 22
  const rows = Array.from({ length: a.length + 1 }, () => new Float64Array(b.length + 1).fill(Infinity))
  rows[0][0] = 0
  for (let i = 1; i <= a.length; i++) {
    const middle = Math.round((i * b.length) / a.length)
    for (let j = Math.max(1, middle - reach); j <= Math.min(b.length, middle + reach); j++) {
      rows[i][j] = away(a[i - 1], b[j - 1]) + turnWeight * turned(a[i - 1], b[j - 1]) + Math.min(rows[i - 1][j - 1], rows[i - 1][j], rows[i][j - 1])
    }
  }
  // Back along the best match. Every point keeps the best direction it was matched with.
  const [misfitsA, misfitsB] = [a.map(() => 1), b.map(() => 1)]
  let gap = 0
  for (let i = a.length, j = b.length; i > 0 && j > 0; ) {
    const turn = turned(a[i - 1], b[j - 1])
    misfitsA[i - 1] = Math.min(misfitsA[i - 1], turn)
    misfitsB[j - 1] = Math.min(misfitsB[j - 1], turn)
    gap += away(a[i - 1], b[j - 1])
    const [both, up, left] = [rows[i - 1][j - 1], rows[i - 1][j], rows[i][j - 1]]
    if (both <= up && both <= left) [i, j] = [i - 1, j - 1]
    else if (up <= left) i--
    else j--
  }
  const most = Math.max(a.length, b.length)
  return { cost: rows[a.length][b.length] / most, gap: gap / most, extra: worstPart(misfitsA), missing: worstPart(misfitsB) }
}

const oneWayGap = (a: Step[], b: Step[]) => a.reduce((sum, point) => sum + Math.min(...b.map((other) => away(point, other))), 0) / a.length
/** The average gap between two drawings, whatever order they were drawn in. */
const shapeGap = (a: Step[], b: Step[]) => Math.max(oneWayGap(a, b), oneWayGap(b, a))

let models: { letter: string; points: Step[] }[] | undefined
/** Worked out at the first check, because it takes a moment. */
const allModels = () => (models ??= Object.entries(shapes).map(([letter, { strokes }]) => ({ letter, points: normalise(strokes) })))

/** Where the first loop of a line closes, counted in points. Only ก and ธ start without one. */
const loopEnd = (line: Stroke) => {
  const gone = line.findIndex((point) => distance(point, line[0]) > spacing * 6)
  return line.findIndex((point, i) => i > gone && i < 80 && distance(point, line[0]) < spacing * 4.5)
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

/** How badly one part of a drawing may fit. Found by trying neat, messy and wrong drawings of every letter. */
const partLimit = 0.2
/** How far apart a drawing and a letter may be on average. */
const gapLimit = 0.13
/** How much better another letter has to fit. Some letters differ in one small notch. */
const otherLetter = 0.92

/** The part around the worst place, as it was drawn, a little longer so that it is easy to see. */
const partAt = (points: Step[], from: number) => {
  const { line } = points[from + Math.floor(partLength / 2)]
  return points.slice(Math.max(0, from - 2), from + partLength + 2).filter((point) => point.line === line).map((point) => point.drawn)
}

type Match = ReturnType<typeof compare>
const fits = ({ gap, missing, extra }: Match) => gap <= gapLimit && missing.misfit <= partLimit && extra.misfit <= partLimit

/** Compares a drawing with a letter. It is forgiving about size, slant and shaky lines, but every part has to be there. */
export const judge = (drawn: Stroke[], letter: string): Verdict => {
  const points = normalise(drawn)
  const target = allModels().find((model) => model.letter === letter)!.points
  const own = compare(points, target)
  const [closest] = allModels()
    .filter((model) => model.letter !== letter)
    .map((model) => ({ letter: model.letter, match: compare(points, model.points) }))
    .filter(({ match }) => fits(match))
    .sort((a, b) => a.match.cost - b.match.cost)
  if (closest && closest.match.cost < own.cost * otherLetter) return { result: 'shape', other: closest.letter }
  if (own.gap > gapLimit) return { result: shapeGap(points, target) < 0.08 ? 'order' : 'shape' }
  if (startsLoopBackwards(drawn, letter)) return { result: 'loop' }
  if (fits(own)) return { result: 'right' }
  return own.missing.misfit >= own.extra.misfit ? { result: 'missing', part: partAt(target, own.missing.from) } : { result: 'extra', part: partAt(points, own.extra.from) }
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
    const off = distance(line[i], finger)
    if (off < gap - 0.5) [best, gap] = [i, off]
  }
  return gap > reach ? { ...trace, isLost: true } : { ...trace, at: best, isLost: false }
}

/** Whether the finger got to the end of its line. People lift it a little early. */
export const isLineDone = (strokes: Stroke[], { stroke, at }: Trace) => at >= strokes[stroke].length - Math.min(8, strokes[stroke].length / 3)

import type { PointerEvent, ReactNode } from 'react'
import { boxSize, spacing, type Point, type Stroke } from '../lib/writing'

const penWidth = 46

const pathOf = (line: Stroke) => `M${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

type LineProps = { line: Stroke; className?: string; width?: number }

export const Line = ({ line, className = '', width = penWidth }: LineProps) =>
  line.length > 0 && <path d={line.length === 1 ? `${pathOf(line)}h0.1` : pathOf(line)} className={className} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />

/** Small enough to leave the smallest loops visible. */
const markerScale = 0.78

/** Where to put the pen. The number shows only when a letter has two lines. */
export const Dot = ({ at: [x, y], number }: { at: Point; number?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${markerScale})`} className="text-ink">
    <circle r="36" className="fill-yellow" stroke="currentColor" strokeWidth="9" />
    {number && (
      <text y="17" textAnchor="middle" className="fill-ink text-[48px] font-extrabold">
        {number}
      </text>
    )}
  </g>
)

/** Points the way the line goes, a little ahead of a place on it. */
export const Arrow = ({ line, from }: { line: Stroke; from: number }) => {
  const tip = Math.min(from + 11, line.length - 1)
  const [x, y] = line[tip]
  const [backX, backY] = line[Math.max(0, tip - 4)]
  return <path d="M-20 -24L22 0L-20 24Z" transform={`translate(${x} ${y}) rotate(${(Math.atan2(y - backY, x - backX) * 180) / Math.PI}) scale(${markerScale})`} className="fill-ink stroke-ink" strokeWidth="8" strokeLinejoin="round" />
}

type Props = {
  label: string
  lines: [top: number, base: number]
  children: ReactNode
  /** Called for each finger or pen movement, with the points since the last call. Without it the square does not take drawing. */
  onDraw?: (phase: 'start' | 'move', points: Point[]) => void
}

/** The frame a letter is drawn in, with the two lines it sits between. As wide as the page, so on a short screen it is wider than it is high, with the letter in the middle. */
export const LetterCanvas = ({ label, lines, children, onDraw }: Props) => {
  const draw = (phase: 'start' | 'move', event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const scale = Math.min(box.width, box.height) / boxSize
    const left = box.left + (box.width - boxSize * scale) / 2
    const top = box.top + (box.height - boxSize * scale) / 2
    // Several movements can arrive as one event, which would cut the corners of a fast line.
    const all = phase === 'move' ? (event.nativeEvent.getCoalescedEvents?.() ?? []) : []
    const points = (all.length > 0 ? all : [event.nativeEvent]).map(({ clientX, clientY }): Point => [(clientX - left) / scale, (clientY - top) / scale])
    onDraw?.(phase, points)
  }

  return (
    <svg
      viewBox={`0 0 ${boxSize} ${boxSize}`}
      role="img"
      aria-label={label}
      className={`block aspect-square max-h-(--square) w-full rounded-md ring-2 ring-rule ring-inset select-none [-webkit-touch-callout:none] ${onDraw ? 'cursor-crosshair touch-none' : ''}`}
      onPointerDown={(event) => {
        // A second finger, or the side of the hand, does not draw.
        if (!onDraw || !event.isPrimary || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        draw('start', event)
      }}
      onPointerMove={(event) => {
        if (onDraw && event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) draw('move', event)
      }}
    >
      {lines.map((y) => (
        <path key={y} d={`M${spacing * 3} ${y}H${boxSize - spacing * 3}`} className="stroke-rule" strokeWidth="5" strokeDasharray="4 18" strokeLinecap="round" />
      ))}
      {children}
    </svg>
  )
}

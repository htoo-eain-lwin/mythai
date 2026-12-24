import type { ToneClip } from '../data/tones'

const width = 100
const height = 80
const seconds = 0.46
const highest = 5
const lowest = -7.5
const yOf = (semitones: number) => ((highest - semitones) / (highest - lowest)) * height

/** A smooth line through the measured points: each point steers the curve and the midpoints join it up. */
const pathOf = ({ duration, pitch }: ToneClip) => {
  const points = pitch.map((semitones, index) => [
    3 + (index / (pitch.length - 1)) * (duration / seconds) * (width - 6),
    yOf(semitones),
  ])
  const [first, ...rest] = points
  const last = rest[rest.length - 1]
  const curves = rest.slice(0, -1).map(([x, y], index) => {
    const [nextX, nextY] = rest[index + 1]
    return `Q${x} ${y} ${(x + nextX) / 2} ${(y + nextY) / 2}`
  })
  return `M${first}${curves.join('')}L${last}`
}

/** The clip's own pitch, on one scale for every clip. It is drawn in time with the voice while the clip plays. */
export const ToneCurve = ({ clip, active, className }: { clip: ToneClip; active: boolean; className?: string }) => {
  const d = pathOf(clip)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={`M0 ${yOf(0)}H${width}`} className="stroke-current opacity-25" strokeWidth="0.75" />
      <path d={d} className={active ? 'stroke-current opacity-20 motion-reduce:stroke-accent motion-reduce:opacity-100' : 'stroke-current'} />
      {active && (
        <path
          d={d}
          pathLength="1"
          className="stroke-accent motion-reduce:hidden"
          strokeDasharray="1 2"
          style={{ animation: `draw-tone ${clip.duration}s linear ${clip.start}s both` }}
        />
      )}
    </svg>
  )
}

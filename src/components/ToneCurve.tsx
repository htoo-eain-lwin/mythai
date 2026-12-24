import type { Tone, ToneClip } from '../data/tones'

/**
 * The shape of each tone the way textbooks draw it, high voice at the top. A recording drifts down at the end of every
 * syllable, which makes a measured mid tone look like a low one.
 */
const shapes: Record<Tone, string> = {
  mid: 'M5 40H95',
  low: 'M5 52C30 66 60 70 95 71',
  falling: 'M5 20C35 4 55 10 95 70',
  high: 'M5 28C40 34 65 28 95 7',
  rising: 'M5 56C35 82 60 78 95 14',
}

/** Drawn in time with the voice while the clip plays. The thin line is the middle of the voice. */
export const ToneCurve = ({ clip, active, className }: { clip: ToneClip; active: boolean; className: string }) => {
  const d = shapes[clip.tone]
  return (
    <svg viewBox="0 0 100 80" className={`overflow-visible ${className}`} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M0 40H100" className="stroke-current opacity-40" strokeWidth="1" />
      <path d={d} className={active ? 'stroke-current opacity-30 motion-reduce:opacity-100' : 'stroke-current'} />
      {active && (
        <path
          // Another syllable starts a new line, also while the last one is still being drawn.
          key={clip.slug}
          d={d}
          pathLength="1"
          className="stroke-current motion-reduce:hidden"
          strokeDasharray="1 2"
          style={{ animation: `draw-tone ${clip.duration}s linear ${clip.start}s both` }}
        />
      )}
    </svg>
  )
}

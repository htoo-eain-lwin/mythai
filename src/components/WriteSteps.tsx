import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLanguage } from '../lib/language'
import { follow, isLineDone, judge, lengthOf, shapes, spacing, spread, traceStart, type Point, type Stroke, type Trace, type Verdict } from '../lib/writing'
import { ArrowIcon, CheckIcon } from './Icons'
import { Arrow, Dot, LetterCanvas, Line } from './LetterCanvas'

type Props = { letter: string; onNext: () => void }

const button = 'tile action min-w-0 px-2 text-sm disabled:bg-neutral-100 disabled:text-quiet disabled:shadow-none xs:text-base'

const Buttons = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-2">{children}</div>

/** Two lines of text always fit, so that the square does not jump when the text changes. */
const Hint = ({ children, strong = false }: { children: ReactNode; strong?: boolean }) => (
  <p aria-live="polite" className={`flex min-h-[2lh] items-center justify-center text-center text-sm text-balance ${strong ? 'font-extrabold' : ''}`}>
    {children}
  </p>
)

const dotsOf = (strokes: Stroke[]) => strokes.map((line, i) => <Dot key={i} at={line[0]} number={strokes.length > 1 ? i + 1 : undefined} />)

/** How fast the pen moves, in points of the line per second. */
const penSpeed = 85
/** The pause between two lines, in points. */
const penLift = 45

export const WatchStep = ({ letter, onNext }: Props) => {
  const { t } = useLanguage()
  const { lines, strokes } = shapes[letter]
  const total = strokes.reduce((sum, line) => sum + line.length, 0) + penLift * (strokes.length - 1)
  // With reduced motion, the letter only draws itself when asked to.
  const [run, setRun] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1))
  const [done, setDone] = useState(run ? 0 : total)

  useEffect(() => {
    if (!run) return
    let frame = 0
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      // The first moment shows only the dot, so that the eye finds the start.
      const at = Math.max(0, ((now - start) / 1000 - 0.6) * penSpeed)
      setDone(Math.min(at, total))
      if (at < total) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [run, total])

  const parts = strokes.map((line, i) => {
    const before = strokes.slice(0, i).reduce((sum, earlier) => sum + earlier.length + penLift, 0)
    return line.slice(0, Math.max(0, Math.ceil(done - before)))
  })
  const pen = done < total ? parts.findLast((part) => part.length > 0)?.at(-1) : undefined

  return (
    <>
      <LetterCanvas label={`${t('howToWrite')} ${letter}`} lines={lines}>
        {strokes.map((line, i) => (
          <Line key={i} line={line} className="text-rule" />
        ))}
        {parts.map((part, i) => (
          <Line key={i} line={part} />
        ))}
        {dotsOf(strokes)}
        {strokes.map((line, i) => (
          <Arrow key={i} line={line} from={0} />
        ))}
        {pen && <circle cx={pen[0]} cy={pen[1]} r="34" className="fill-ink" />}
      </LetterCanvas>
      <Hint>{t(strokes.length > 1 ? 'watchHintTwo' : 'watchHint')}</Hint>
      <Buttons>
        <button type="button" onClick={() => setRun((count) => count + 1)} className={`${button} bg-rule text-ink`}>
          {t('watchAgain')}
        </button>
        <button type="button" onClick={onNext} className={`${button} bg-yellow text-ink`}>
          {t('stepTrace')}
          <ArrowIcon />
        </button>
      </Buttons>
    </>
  )
}

export const TraceStep = ({ letter, onNext, onDone }: Props & { onDone: () => void }) => {
  const { t } = useLanguage()
  const { lines, strokes } = shapes[letter]
  const [trace, setTrace] = useState(traceStart)
  /** Kept outside the state because several movements can come between two renders. */
  const latest = useRef(traceStart)
  /** Where the finger was last, or null when it has to be put down again. */
  const finger = useRef<Point | null>(null)
  const isDone = trace.stroke === strokes.length

  const update = (next: Trace) => {
    latest.current = next
    setTrace(next)
  }

  const draw = (phase: 'start' | 'move', points: Point[]) => {
    if (latest.current.stroke === strokes.length) return
    if (phase === 'start') finger.current = points[0]
    if (!finger.current) return
    let next = latest.current
    for (const point of spread([finger.current, ...points], spacing)) {
      next = follow(strokes, next, point)
      if (isLineDone(strokes, next)) {
        // The next line starts with putting the finger down again.
        finger.current = null
        update({ stroke: next.stroke + 1, at: 0, isLost: false })
        if (next.stroke + 1 === strokes.length) onDone()
        return
      }
    }
    finger.current = points[points.length - 1]
    update(next)
  }

  const line = strokes[trace.stroke]
  return (
    <>
      <LetterCanvas label={`${t('stepTrace')} ${letter}`} lines={lines} onDraw={draw}>
        {strokes.map((guide, i) => (
          <Line key={i} line={guide} className="text-rule" />
        ))}
        {strokes.map((guide, i) => (
          <Line key={i} line={i < trace.stroke ? guide : i === trace.stroke && trace.at > 0 ? guide.slice(0, trace.at + 1) : []} />
        ))}
        {line && (
          <>
            <Arrow line={line} from={trace.at} />
            <g className={trace.isLost ? 'motion-safe:animate-pulse' : ''}>
              <Dot at={line[trace.at]} />
            </g>
          </>
        )}
      </LetterCanvas>
      <Hint strong={isDone || trace.isLost}>{t(isDone ? 'traceDone' : trace.isLost ? 'traceLost' : trace.stroke > 0 && trace.at === 0 ? 'traceSecond' : 'traceHint')}</Hint>
      <Buttons>
        <button
          type="button"
          onClick={() => {
            finger.current = null
            update(traceStart)
          }}
          className={`${button} bg-rule text-ink`}
        >
          {t('startOver')}
        </button>
        <button type="button" onClick={onNext} className={`${button} ${isDone ? 'bg-yellow' : 'bg-rule'} text-ink`}>
          {t('stepWrite')}
          <ArrowIcon />
        </button>
      </Buttons>
    </>
  )
}

/** A drawing shorter than this is a slip of the finger. */
const leastLength = 300

export const MemoryStep = ({ letter, onNext, onVerdict, onRetry }: Props & { onVerdict: (isRight: boolean) => void; onRetry: () => void }) => {
  const { t } = useLanguage()
  const { lines, strokes } = shapes[letter]
  const [drawn, setDrawn] = useState<Stroke[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)

  const draw = (phase: 'start' | 'move', points: Point[]) => setDrawn((before) => (phase === 'start' ? [...before, points] : [...before.slice(0, -1), [...(before.at(-1) ?? []), ...points]]))

  const check = () => {
    // Taps are left out.
    const result = judge(
      drawn.filter((line) => lengthOf([line]) > spacing * 2),
      letter,
    )
    setVerdict(result)
    onVerdict(result.result === 'right')
  }
  const clear = () => {
    setDrawn([])
    setVerdict(null)
    onRetry()
  }

  // After a mistake the yellow button stays on the right, where Check was, so that a second tap does not skip the letter.
  const isRight = verdict?.result === 'right'
  const hint = !verdict
    ? t('writeHint')
    : { right: t('verdictRight'), order: t('verdictOrder'), loop: t('verdictLoop'), shape: t('verdictShape'), missing: t('verdictMissing'), extra: t('verdictExtra') }[verdict.result]

  return (
    <>
      <LetterCanvas label={t('stepWrite')} lines={lines} onDraw={verdict ? undefined : draw}>
        {verdict && (
          <g className="animate-pop [transform-box:fill-box] [transform-origin:center]">
            {strokes.map((line, i) => (
              <Line key={i} line={line} className={isRight ? '' : 'opacity-45'} />
            ))}
          </g>
        )}
        {drawn.map((line, i) => (
          <Line key={i} line={line} className="text-ink" width={verdict ? 14 : 34} />
        ))}
        {verdict && 'part' in verdict && (
          <>
            <Line line={verdict.part} className="text-ink" width={72} />
            <Line line={verdict.part} className="text-yellow" width={50} />
            {verdict.result === 'missing' && <Arrow line={verdict.part} from={0} />}
          </>
        )}
        {verdict && !isRight && !('part' in verdict) && (
          <>
            {dotsOf(strokes)}
            {strokes.map((line, i) => (
              <Arrow key={i} line={line} from={0} />
            ))}
          </>
        )}
      </LetterCanvas>
      <Hint strong={verdict !== null}>
        {verdict?.result === 'shape' && verdict.other ? (
          <span>
            {t('verdictOther')}{' '}
            <span lang="th" className="font-thai text-xl">
              {verdict.other}
            </span>
          </span>
        ) : (
          <span>
            {isRight && <CheckIcon className="mr-1 inline size-5" />}
            {hint}
          </span>
        )}
      </Hint>
      <Buttons>
        <button type="button" onClick={clear} disabled={drawn.length === 0} className={`${button} ${verdict && !isRight ? 'order-last bg-yellow' : 'bg-rule'} text-ink`}>
          {t(verdict ? 'oneMoreTime' : 'clear')}
        </button>
        {verdict ? (
          <button type="button" onClick={onNext} className={`${button} ${isRight ? 'bg-yellow' : 'bg-rule'} text-ink`}>
            {t('nextLetter')}
            <ArrowIcon />
          </button>
        ) : (
          <button type="button" onClick={check} disabled={lengthOf(drawn) < leastLength} className={`${button} bg-yellow text-ink`}>
            {t('check')}
          </button>
        )}
      </Buttons>
    </>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { LessonGone, loadLesson, loadedLesson } from '../data/lessons'

/** Downloads one lesson. It is undefined until it arrives. */
export const useLesson = (day: string) => {
  const [, setArrived] = useState<string | null>(null)
  const [failure, setFailure] = useState<{ day: string; isGone: boolean } | null>(null)
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setFailure(null)
    setAttempt((count) => count + 1)
  }, [])

  useEffect(() => {
    loadLesson(day).then(
      () => setArrived(day),
      (error: unknown) => setFailure({ day, isGone: error instanceof LessonGone }),
    )
  }, [day, attempt])

  const lesson = loadedLesson(day)
  const failed = !lesson && failure?.day === day
  useEffect(() => {
    if (!failed) return
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [failed, retry])

  return { lesson, failed, isGone: failed && failure.isGone, retry }
}

import { useEffect, useState } from 'react'
import { loadLesson, loadedLesson } from '../data/lessons'

/** Downloads one lesson. It is undefined until it arrives. */
export const useLesson = (day: string) => {
  const [arrived, setArrived] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    loadLesson(day).then(
      () => setArrived(day),
      () => setFailed(day),
    )
  }, [day])

  const lesson = loadedLesson(day)
  return { lesson, failed: !lesson && failed === day && arrived !== day }
}

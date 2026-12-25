import { useCallback, useEffect, useRef, useState } from 'react'
import { soundUrl } from './sounds'

/** Plays files from public/, wherever the site is hosted. Plays one clip at a time: starting another, or leaving the page, stops the current one. */
export const useAudio = () => {
  const current = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  const stop = useCallback(() => {
    current.current?.pause()
    current.current = null
  }, [])

  useEffect(() => stop, [stop])

  const play = useCallback(
    async (src: string) => {
      stop()
      const audio = new Audio(soundUrl(src))
      const finish = () => {
        if (current.current === audio) setPlaying(null)
      }
      current.current = audio
      // A phone call pauses it, and a lost connection breaks it off.
      for (const event of ['ended', 'pause', 'error']) audio.addEventListener(event, finish)
      setFailed(false)
      setPlaying(src)
      try {
        await audio.play()
      } catch {
        // Pausing a clip that is still loading also lands here; only a clip nobody replaced has really failed.
        if (current.current === audio) {
          setPlaying(null)
          setFailed(true)
        }
      }
    },
    [stop],
  )

  return { play, playing, failed }
}

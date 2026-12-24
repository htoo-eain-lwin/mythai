import { useEffect, useState } from 'react'

const storageKey = 'mythai-written'

const readSaved = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter((slug) => typeof slug === 'string') : []
  } catch {
    return []
  }
}

/** Which letters have been written from memory, by slug. */
export const useWritten = () => {
  const [written, setWritten] = useState(readSaved)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(written))
    } catch {
      // Private browsing can block storage; the letters then count until the page closes.
    }
  }, [written])

  /** Keeps what another tab has saved since. */
  const addWritten = (slug: string) => setWritten((before) => [...new Set([...before, ...readSaved(), slug])])

  return { written, addWritten }
}

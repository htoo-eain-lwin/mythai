import { useCallback, useState } from 'react'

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

  const addWritten = useCallback((slug: string) => {
    const after = [...new Set([...readSaved(), slug])]
    setWritten(after)
    try {
      localStorage.setItem(storageKey, JSON.stringify(after))
    } catch {
      // Private browsing can block storage; the letters then count until the page closes.
    }
  }, [])

  return { written, addWritten }
}

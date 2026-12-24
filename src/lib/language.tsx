import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { text, type Language } from '../data/text'

type TextKey = keyof (typeof text)['en']

// Not the older 'mythai-language', which was saved as English on a first visit without anyone choosing it.
const storageKey = 'mythai-chosen-language'

const readSaved = (): Language => {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'my'
  } catch {
    return 'my'
  }
}

type LanguageContext = {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TextKey) => string
  /** A number in the digits of the language. */
  digits: (number: number) => string
}

const burmese = (number: number) => String(number).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[Number(digit)])

const Context = createContext<LanguageContext | null>(null)

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setShown] = useState<Language>(readSaved)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = (chosen: Language) => {
    setShown(chosen)
    try {
      localStorage.setItem(storageKey, chosen)
    } catch {
      // Private browsing can block storage; the choice then lasts until the page closes.
    }
  }

  return <Context value={{ language, setLanguage, t: (key) => text[language][key], digits: language === 'my' ? burmese : String }}>{children}</Context>
}

// oxlint-disable-next-line react/only-export-components -- the provider and its hook belong together
export const useLanguage = () => {
  const context = useContext(Context)
  if (!context) throw new Error('useLanguage needs a LanguageProvider')
  return context
}

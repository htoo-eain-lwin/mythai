import { useLanguage } from '../lib/language'

/** The title every page opens with, and how many things it teaches. */
export const PageTitle = ({ label, count }: { label: 'consonants' | 'vowels' | 'lessons' | 'tones'; count: number }) => {
  const { t, digits } = useLanguage()
  return (
    <h1 className="page-title">
      {t(label)} <span className="text-quiet tabular-nums">{digits(count)}</span>
    </h1>
  )
}

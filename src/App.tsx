import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ConsonantsPage } from './components/ConsonantsPage'
import { TonesPage } from './components/TonesPage'
import { VowelsPage } from './components/VowelsPage'
import { useLanguage, type Language } from './lib/language'

const pages = [
  { path: '/consonants', label: 'consonants' },
  { path: '/vowels', label: 'vowels' },
  { path: '/tones', label: 'tones' },
] as const

const languages: { id: Language; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'my', label: 'မြန်မာ', short: 'MY' },
]

const App = () => {
  const { language, setLanguage, t } = useLanguage()

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-rule bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-stretch gap-4 px-4 sm:gap-8 sm:px-6">
          <Link to="/" className="flex items-center font-semibold whitespace-nowrap">
            My Thai
          </Link>
          <nav className="flex gap-3 sm:gap-6">
            {pages.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex items-center border-y-3 border-transparent text-sm transition-colors ${isActive ? 'border-b-accent font-semibold' : 'text-quiet hover:text-ink'}`
                }
              >
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div role="group" aria-label={t('language')} className="ml-auto flex items-center gap-2 text-sm sm:gap-3">
            {languages.map(({ id, label, short }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-label={label}
                aria-pressed={id === language}
                onClick={() => setLanguage(id)}
                className="py-2 text-quiet transition-colors hover:text-ink aria-pressed:font-semibold aria-pressed:text-ink"
              >
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Routes>
          <Route path="/consonants" element={<ConsonantsPage />} />
          <Route path="/vowels" element={<VowelsPage />} />
          <Route path="/tones" element={<TonesPage />} />
          <Route path="*" element={<Navigate to="/consonants" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App

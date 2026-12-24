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
      {/* The shadow covers the sliver above the bar that shows at a fractional scroll position. */}
      <header className="sticky top-0 z-20 bg-purple text-white shadow-[0_-2px_var(--color-purple)] [&_:focus-visible]:outline-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 xs:gap-2 sm:gap-8 sm:px-6">
          <Link to="/" aria-label="My Thai" className="flex items-center text-3xl leading-none">
            🇹🇭
          </Link>
          <nav className="flex sm:gap-2">
            {pages.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `rounded-md px-1 py-2 text-xs font-extrabold transition-colors xs:px-2 xs:text-sm sm:px-4 ${isActive ? 'bg-white text-purple' : 'hover:bg-white/15'}`
                }
              >
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div role="group" aria-label={t('language')} className="-mr-1 ml-auto flex items-center text-sm sm:gap-1">
            {languages.map(({ id, label, short }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-label={label}
                aria-pressed={id === language}
                onClick={() => setLanguage(id)}
                className="px-1 py-2 opacity-70 transition-opacity hover:opacity-100 aria-pressed:font-extrabold aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-4 aria-pressed:opacity-100"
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

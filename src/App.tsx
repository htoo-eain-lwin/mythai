import { useEffect } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { ConsonantsPage } from './components/ConsonantsPage'
import { LessonsPage } from './components/LessonsPage'
import { TonesPage } from './components/TonesPage'
import { VowelsPage } from './components/VowelsPage'
import { useLanguage, type Language } from './lib/language'
import { preloadSounds } from './lib/sounds'

const pages = [
  { path: '/consonants', label: 'consonants' },
  { path: '/vowels', label: 'vowels' },
  { path: '/tones', label: 'tones' },
  { path: '/lessons', label: 'lessons' },
] as const

const languages: { id: Language; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'my', label: 'မြန်မာ', short: 'MY' },
]

const App = () => {
  const { language, setLanguage, t } = useLanguage()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const lessonId = params.get('lesson')

  useEffect(() => preloadSounds(pathname, lessonId), [pathname, lessonId])

  return (
    <>
      {/* The shadow covers the sliver above the bar that shows at a fractional scroll position. */}
      <header className="sticky top-0 z-20 bg-purple text-white shadow-[0_-2px_var(--color-purple)] [&_:focus-visible]:outline-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:gap-6 md:gap-8 sm:px-6">
          <Link to="/" aria-label="My Thai" className="hidden items-center text-3xl leading-none xs:flex">
            🇹🇭
          </Link>
          <nav className="flex sm:gap-2">
            {pages.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `rounded-md px-1 py-2 text-xs font-extrabold transition-colors sm:px-3 sm:text-sm md:px-4 ${isActive ? 'bg-white text-purple' : 'hover:bg-white/15'}`
                }
              >
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div role="group" aria-label={t('language')} className="-mr-1 ml-auto flex items-center text-sm sm:gap-1">
            {/* A phone has room for one, so it shows only the language to switch to. */}
            {languages.map(({ id, label, short }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-label={label}
                aria-pressed={id === language}
                onClick={() => setLanguage(id)}
                className="px-1 py-2 opacity-70 transition-opacity hover:opacity-100 max-sm:aria-pressed:hidden aria-pressed:font-extrabold aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-4 aria-pressed:opacity-100"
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
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="*" element={<Navigate to="/consonants" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App

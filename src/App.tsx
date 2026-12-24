import { Suspense, lazy, useEffect } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { ConsonantsPage } from './components/ConsonantsPage'
import { LessonsPage } from './components/LessonsPage'
import { TonesPage } from './components/TonesPage'
import { VowelsPage } from './components/VowelsPage'
import { useLanguage, type Language } from './lib/language'
import { reloadForUpdate } from './lib/reload'
import { preloadSounds } from './lib/sounds'

const PageFailed = () => {
  const { t } = useLanguage()
  return (
    <div role="alert" className="flex flex-col items-start gap-4 pt-10">
      <p>{t('pageFailed')}</p>
      <button type="button" onClick={() => window.location.reload()} className="tile bg-yellow px-5 pt-3 pb-4 font-extrabold">
        {t('tryAgain')}
      </button>
    </div>
  )
}

/** Loaded when it is opened, because the pen paths of all the letters are only needed there. */
const WritePage = lazy(() =>
  import('./components/WritePage').catch(() => {
    // After an update the old file is gone.
    reloadForUpdate()
    return { default: PageFailed }
  }),
)

const pages = [
  { path: '/consonants', label: 'consonants' },
  { path: '/vowels', label: 'vowels' },
  { path: '/write', label: 'write' },
  { path: '/tones', label: 'tones' },
  { path: '/lessons', label: 'lessons' },
] as const

const languages: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'my', label: 'မြန်မာ' },
]

const App = () => {
  const { language, setLanguage, t } = useLanguage()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const lessonId = params.get('lesson')

  useEffect(() => void preloadSounds(pathname, lessonId), [pathname, lessonId])

  return (
    <>
      {/* On a phone the first row scrolls away and only the tabs stay. The shadow covers the sliver above the bar that shows at a fractional scroll position. */}
      <header className="sticky -top-12 z-20 bg-purple text-white shadow-[0_-2px_var(--color-purple)] sm:top-0 [&_:focus-visible]:-outline-offset-2 [&_:focus-visible]:outline-current">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center px-2 sm:h-16 sm:flex-nowrap sm:gap-4 sm:px-6 lg:gap-6">
          <Link to="/" aria-label="My Thai" className="flex h-12 items-center px-2 text-3xl leading-none sm:px-0">
            🇹🇭
          </Link>
          {/* The open tab is white and touches the page, so it reads as part of it. */}
          <nav className="order-last flex h-12 w-full items-end sm:order-none sm:h-full sm:w-auto sm:gap-1">
            {pages.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex h-11 flex-auto items-center justify-center rounded-t-lg px-1 text-xs xs:text-sm font-extrabold transition-colors sm:h-12 sm:px-2 md:px-4 lg:px-6 lg:text-base ${isActive ? 'bg-white text-purple' : 'hover:bg-white/15'}`
                }
              >
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div role="group" aria-label={t('language')} className="mr-2 ml-auto flex rounded-md bg-black/25 p-0.5 text-xs sm:mr-0">
            {languages.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-pressed={id === language}
                onClick={() => setLanguage(id)}
                className="flex h-8 items-center rounded px-3 transition-colors hover:bg-white/10 aria-pressed:bg-white/25 aria-pressed:font-extrabold"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <Routes>
          <Route path="/consonants" element={<ConsonantsPage />} />
          <Route path="/vowels" element={<VowelsPage />} />
          <Route
            path="/write"
            element={
              <Suspense fallback={<p className="animate-late pt-10 text-quiet">{t('loading')}</p>}>
                <WritePage />
              </Suspense>
            }
          />
          <Route path="/tones" element={<TonesPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="*" element={<Navigate to="/consonants" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default App

import { Suspense, lazy, useEffect, useLayoutEffect, type ComponentType } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { ConsonantsPage } from './components/ConsonantsPage'
import { BookIcon, PencilIcon, ToneIcon } from './components/Icons'
import { TonesPage } from './components/TonesPage'
import { VowelsPage } from './components/VowelsPage'
import type { Language } from './data/text'
import { useLanguage } from './lib/language'
import { reloadForUpdate } from './lib/reload'
import { preloadPage } from './lib/sounds'

const PageFailed = () => {
  const { t } = useLanguage()
  return (
    <div role="alert" className="flex flex-col items-start gap-4">
      <p>{t('pageFailed')}</p>
      <button type="button" onClick={() => window.location.reload()} className="tile action bg-yellow">
        {t('tryAgain')}
      </button>
    </div>
  )
}

// Kept out of the first download, because the pen paths and the lesson words are only needed there. They are fetched soon after.
const loadWritePage = () => import('./components/WritePage')
const loadLessonsPage = () => import('./components/LessonsPage').then(({ LessonsPage }) => ({ default: LessonsPage }))

const lazyPage = (load: () => Promise<{ default: ComponentType }>) =>
  lazy(() =>
    load().catch(() => {
      // After an update the old file is gone. Without a connection a reload would only lose the page.
      if (navigator.onLine) reloadForUpdate()
      return { default: PageFailed }
    }),
  )
const WritePage = lazyPage(loadWritePage)
const LessonsPage = lazyPage(loadLessonsPage)

/** Opens a page at its top. Going back keeps its place, and so do choices within a page, which replace the address. */
const ScrollToTop = () => {
  const location = useLocation()
  const type = useNavigationType()
  useLayoutEffect(() => {
    if (type === 'PUSH') window.scrollTo(0, 0)
  }, [location, type])
  return null
}

const pages = [
  { path: '/consonants', label: 'consonants', icon: 'ก' },
  { path: '/vowels', label: 'vowels', icon: 'ไ' },
  { path: '/lessons', label: 'lessons', icon: <BookIcon /> },
  { path: '/tones', label: 'tones', icon: <ToneIcon /> },
  { path: '/write', label: 'write', icon: <PencilIcon className="size-5" /> },
] as const

const languages: { id: Language; flag: string; name: string }[] = [
  { id: 'en', flag: '🇬🇧', name: 'English' },
  { id: 'my', flag: '🇲🇲', name: 'မြန်မာ' },
]

const App = () => {
  const { language, setLanguage, t } = useLanguage()
  const { pathname } = useLocation()

  // If this fails, opening the page tries again. A browser that remembers the failure needs the reload above.
  useEffect(() => void Promise.allSettled([loadWritePage(), loadLessonsPage()]), [])
  useEffect(() => void preloadPage(pathname), [pathname])

  const page = pages.find(({ path }) => path === pathname)
  const title = page ? `${t(page.label)} · My Thai` : 'My Thai'
  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <header className="z-20 bg-purple px-[env(safe-area-inset-left)] text-white sm:sticky sm:top-0 [&_:focus-visible]:-outline-offset-2 [&_:focus-visible]:outline-current">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center px-2 sm:h-16 sm:flex-nowrap sm:gap-4 sm:px-6 lg:gap-6">
          <Link to="/" aria-label="My Thai" className="flex h-12 items-center px-2">
            <img src={`${import.meta.env.BASE_URL}images/logo.svg`} alt="" width={100} height={100} className="size-10 sm:size-12" />
          </Link>
          <div role="group" aria-label={t('language')} className="mr-2 ml-auto flex rounded-md bg-black/25 p-0.5 sm:order-last sm:mr-0">
            {languages.map(({ id, flag, name }) => (
              <button
                key={id}
                type="button"
                lang={id}
                aria-label={name}
                title={name}
                aria-pressed={id === language}
                onClick={() => setLanguage(id)}
                className="flex h-10 items-center rounded px-3 text-2xl leading-none transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-purple"
              >
                {flag}
              </button>
            ))}
          </div>
          {/* On a phone the tabs are a bar at the bottom, like in an app. Elsewhere the open tab is white and touches the page, so it reads as part of it. */}
          <nav className="fixed inset-x-0 bottom-0 z-20 flex h-(--tabs) gap-0.5 bg-purple px-1 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] sm:static sm:h-full sm:items-end sm:gap-1 sm:p-0">
            {pages.map(({ path, label, icon }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center justify-center rounded-lg text-xs font-extrabold transition-colors sm:h-12 sm:flex-auto sm:flex-row sm:rounded-b-none sm:px-2 sm:text-sm md:px-4 lg:px-6 lg:text-base ${isActive ? 'bg-white text-purple' : 'hover:bg-white/15'}`
                }
              >
                <span aria-hidden="true" className="grid h-6 place-items-center font-thai text-xl leading-none sm:hidden">
                  {icon}
                </span>
                <span className="leading-6 whitespace-nowrap sm:leading-[inherit]">{t(label)}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto mb-(--tabs) max-w-6xl px-4 pt-4 pb-20 sm:px-[max(1.5rem,env(safe-area-inset-left))] sm:pt-8">
        {/* Before the pages, so that a page can still choose its own starting place. */}
        <ScrollToTop />
        <Suspense fallback={<p className="animate-late text-quiet">{t('loading')}</p>}>
          <Routes>
            <Route path="/consonants" element={<ConsonantsPage />} />
            <Route path="/vowels" element={<VowelsPage />} />
            <Route path="/write" element={<WritePage />} />
            <Route path="/tones" element={<TonesPage />} />
            <Route path="/lessons" element={<LessonsPage />} />
            <Route path="*" element={<Navigate to="/consonants" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  )
}

export default App

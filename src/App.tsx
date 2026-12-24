import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { ConsonantsPage } from './components/ConsonantsPage'
import { TonesPage } from './components/TonesPage'
import { VowelsPage } from './components/VowelsPage'
import { useLanguage } from './lib/language'

const pages = [
  { path: '/consonants', label: 'consonants' },
  { path: '/vowels', label: 'vowels' },
  { path: '/tones', label: 'tones' },
] as const

const App = () => {
  const { language, setLanguage, t } = useLanguage()

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-1 px-4">
          <NavLink to="/" className="mr-auto font-bold whitespace-nowrap sm:text-lg">
            My Thai
          </NavLink>
          <nav className="flex sm:gap-1">
            {pages.map(({ path, label }) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `rounded-lg px-2 py-2 text-sm font-medium transition-colors sm:px-3 ${isActive ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-600 hover:text-neutral-900'}`
                }
              >
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            lang={language === 'en' ? 'my' : 'en'}
            onClick={() => setLanguage(language === 'en' ? 'my' : 'en')}
            className="ml-1 cursor-pointer rounded-lg border border-neutral-200 px-2 py-1.5 text-sm font-medium transition-colors hover:border-neutral-400 sm:px-3"
          >
            {language === 'en' ? 'မြန်မာ' : 'English'}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-12">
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

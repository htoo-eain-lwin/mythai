import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/800.css'
import '@fontsource/noto-sans-thai-looped/thai-500.css'
import '@fontsource/noto-sans-thai-looped/thai-700.css'
import './fonts/fonts.css'
import './index.css'
import App from './App'
import { LanguageProvider } from './lib/language'
import { countVisits } from './lib/visits'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)

countVisits()

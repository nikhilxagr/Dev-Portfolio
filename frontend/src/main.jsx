import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from '@/context/ThemeContext'
import { UserAuthProvider } from '@/context/UserAuthContext'
import { SiteContentProvider } from '@/context/SiteContentContext'
import { tryGuardedChunkReload } from '@/utils/lazyWithRetry'

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }

  // Recover automatically once when Vite hits a stale post-deploy chunk hash
  window.addEventListener('vite:preloadError', (event) => {
    if (tryGuardedChunkReload()) {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <SiteContentProvider>
        <HelmetProvider>
          <BrowserRouter>
            <UserAuthProvider>
              <App />
            </UserAuthProvider>
          </BrowserRouter>
        </HelmetProvider>
      </SiteContentProvider>
    </ThemeProvider>
  </StrictMode>,
)

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { updateViaCache: 'none' })
        .catch(() => undefined)
    })
  } else {
    // Ensure localhost dev mode never stays pinned to a stale production SW cache
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister().catch(() => undefined))
    }).catch(() => undefined)
  }
}

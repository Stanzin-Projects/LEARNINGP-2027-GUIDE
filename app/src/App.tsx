import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'

import { SearchDialog, Topbar } from '@/components/Topbar'
import { Welcome } from '@/components/Welcome'
import { useAuth } from '@/lib/auth'
import { setProgressUser } from '@/lib/progress'
import { Challenges } from '@/pages/Challenges'
import { Cheatsheets } from '@/pages/Cheatsheets'
import { Home } from '@/pages/Home'
import { Interview } from '@/pages/Interview'
import { Learn } from '@/pages/Learn'
import { LessonPage } from '@/pages/LessonPage'
import { Practice } from '@/pages/Practice'
import { ProgressPage } from '@/pages/ProgressPage'
import { Revision } from '@/pages/Revision'

const WELCOMED = 'stanzin:welcomed:v1'

function storedTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('stanzin:theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage blocked: follow the system */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function ScrollToTop() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, search])
  return null
}

export default function App() {
  const user = useAuth()
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storedTheme())
  const [welcomed, setWelcomed] = useState(() => {
    try {
      return sessionStorage.getItem(WELCOMED) === '1'
    } catch {
      return false
    }
  })
  const [searching, setSearching] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0d1117' : '#ffffff'
    )
    try {
      localStorage.setItem('stanzin:theme', theme)
    } catch {
      /* storage blocked */
    }
  }, [theme])

  useEffect(() => {
    setProgressUser(user?.id ?? null)
  }, [user?.id])

  useEffect(() => {
    const openLogin = () => {
      setWelcomed(false)
      navigate('/')
    }
    window.addEventListener('stanzin:open-login', openLogin)
    return () => window.removeEventListener('stanzin:open-login', openLogin)
  }, [navigate])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearching((value) => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const enter = () => {
    try {
      sessionStorage.setItem(WELCOMED, '1')
    } catch {
      /* the gate is a nicety; the site still works without storage */
    }
    setWelcomed(true)
  }

  if (!welcomed) return <Welcome user={user} onEnter={enter} />

  return (
    <div className="min-h-screen bg-canvas">
      <div className="note-bar flex items-center justify-center gap-2 border-b border-line bg-panel px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-dim">
        <span aria-hidden="true">✦</span>
        <strong className="font-semibold text-ink">2027 · road to software engineer</strong>
        <span aria-hidden="true">✦</span>
      </div>

      <Topbar
        user={user}
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
        onSearch={() => setSearching(true)}
      />

      <ScrollToTop />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/lesson/*" element={<LessonPage />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="/cheatsheets" element={<Cheatsheets />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/progress" element={<ProgressPage user={user} />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer className="mt-20 border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-[12px] text-dim sm:flex-row sm:px-6">
          <p>2027 — road to software engineer, one lesson at a time.</p>
          <p>Computer Science · built for steady practice</p>
        </div>
      </footer>

      <SearchDialog
        open={searching}
        onClose={() => setSearching(false)}
      />
    </div>
  )
}

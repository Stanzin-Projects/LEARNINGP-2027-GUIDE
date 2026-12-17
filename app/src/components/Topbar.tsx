import { useMemo, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LogIn, LogOut, Moon, Search, Sun } from 'lucide-react'

import { openLoginScreen, signOut, type User } from '@/lib/auth'
import { LESSONS, TRACKS, trackFor } from '@/lib/content'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/learn', label: 'Learn' },
  { to: '/practice', label: 'Practice' },
  { to: '/revision', label: 'Revision' },
  { to: '/cheatsheets', label: 'Cheatsheets' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/progress', label: 'Progress' },
]

export function Topbar({
  user,
  theme,
  onToggleTheme,
  onSearch,
}: {
  user: User | null
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onSearch: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas backdrop-blur-xl">
      <div className="mx-auto flex h-[62px] w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="Stanzin Paldan, home" className="flex items-center">
          <span className="relative block h-14 w-[89px] overflow-hidden rounded-md bg-white">
            <img
              src="/logo.webp"
              alt="Stanzin Paldan"
              width={1600}
              height={900}
              className="absolute w-[257.5px] max-w-none"
              style={{ top: '-43.1px', left: '-89.8px' }}
            />
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex" aria-label="Sections">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-2.5 py-1.5 text-[13px] text-dim transition hover:bg-panel hover:text-ink',
                  isActive && 'bg-panel font-semibold text-ink'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <span className="flex-1" />

        <button
          type="button"
          onClick={onSearch}
          aria-label="Search topics"
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-[12.5px] text-dim transition hover:border-dim hover:text-ink"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search topics…</span>
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-dim sm:inline">
            Ctrl K
          </kbd>
        </button>

        {user ? (
          <div className="flex items-center gap-1.5">
            <span
              title={user.email}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-1.5 py-1 text-[12px] text-ink"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="hidden max-w-[88px] truncate sm:inline">{user.name}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                signOut()
                openLoginScreen()
              }}
              aria-label="Log out"
              title="Log out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-dim transition hover:text-ink"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openLoginScreen()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 text-[12px] font-medium text-ink transition hover:border-dim"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Log in
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle dark mode"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-panel text-dim transition hover:text-ink"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Sections"
          className="inline-flex h-8 items-center justify-center rounded-lg border border-line bg-panel px-2 text-[12px] text-dim md:hidden"
        >
          Menu
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-canvas px-4 py-2 md:hidden" aria-label="Sections">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'block rounded-md px-2 py-2 text-sm text-dim',
                  isActive && 'bg-panel font-semibold text-ink'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const entries = [
      ...LESSONS.map((entry) => ({
        title: entry.lesson.title,
        meta: `${trackFor(entry.module).name} · ${entry.module.num} · ${entry.module.title}`,
        to: `/lesson/${entry.lesson.id}`,
      })),
      ...TRACKS.map((track) => ({
        title: track.label,
        meta: 'Subject',
        to: `/learn?track=${track.id}`,
      })),
      { title: 'Practice', meta: 'Quizzes', to: '/practice' },
      { title: 'Revision', meta: 'Wrong answers and key points', to: '/revision' },
      { title: 'Interview test', meta: 'Timed mixed test', to: '/interview' },
      { title: 'Cheatsheets', meta: 'Tables', to: '/cheatsheets' },
      { title: 'Challenges', meta: 'Problems', to: '/challenges' },
    ]

    if (!needle) return entries.slice(0, 8)
    return entries
      .filter((entry) => `${entry.title} ${entry.meta}`.toLowerCase().includes(needle))
      .slice(0, 18)
  }, [query])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the course"
        className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-dim" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setIndex(0)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') onClose()
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setIndex((value) => Math.min(value + 1, results.length - 1))
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setIndex((value) => Math.max(value - 1, 0))
              }
              if (event.key === 'Enter' && results[index]) {
                window.location.hash = '#' + results[index].to
                onClose()
              }
            }}
            placeholder="Search lessons, patterns, challenges…"
            className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-dim"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-dim">Esc</kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-3 py-6 text-sm text-dim">No matches for “{query}”.</p>
          )}
          {results.map((entry, entryIndex) => (
            <Link
              key={entry.to + entry.title + entryIndex}
              to={entry.to}
              onClick={onClose}
              onMouseEnter={() => setIndex(entryIndex)}
              className={cn(
                'flex flex-col gap-0.5 rounded-lg px-3 py-2.5 transition',
                entryIndex === index ? 'bg-panel' : 'hover:bg-panel'
              )}
            >
              <span className="text-sm font-medium text-ink">{entry.title}</span>
              <span className="text-[11.5px] text-dim">{entry.meta}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-dim">
          <span>↑ ↓ to move</span>
          <span>Enter to open</span>
        </div>
      </div>
    </div>
  )
}

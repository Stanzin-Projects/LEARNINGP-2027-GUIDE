import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Download, Flame, RotateCcw, Upload } from 'lucide-react'

import { openLoginScreen, type User } from '@/lib/auth'
import { COURSE, TOTAL_LESSONS, lessonById, trackFor } from '@/lib/content'
import {
  dueReviewKeys,
  exportProgress,
  importProgress,
  recentDays,
  resetProgress,
  setDailyGoal,
  studyStreak,
  todayKey,
  toggleBookmark,
  useProgress,
} from '@/lib/progress'
import { cn } from '@/lib/utils'

const GOAL_CHOICES = [3, 5, 10]

export function ProgressPage({ user }: { user: User | null }) {
  const progress = useProgress()
  const fileInput = useRef<HTMLInputElement | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const done = Object.keys(progress.done).filter((id) =>
    COURSE.modules.some((module) => module.lessons.some((lesson) => lesson.id === id))
  ).length
  const pct = TOTAL_LESSONS ? Math.round((done / TOTAL_LESSONS) * 100) : 0
  const minutesDone = COURSE.modules.reduce(
    (sum, module) =>
      sum +
      module.lessons.reduce(
        (inner, lesson) => inner + (progress.done[lesson.id] ? lesson.minutes ?? 0 : 0),
        0
      ),
    0
  )
  const resume = progress.last
    ? COURSE.modules.flatMap((module) => module.lessons).find((lesson) => lesson.id === progress.last)
    : null

  const days = recentDays(progress, 7)
  const peak = Math.max(1, ...days.map((day) => day.count))
  const streak = studyStreak(progress)
  const activeDays = Object.values(progress.days).filter((count) => count > 0).length
  const today = progress.days[todayKey()] ?? 0
  const goal = progress.goal
  const goalPct = Math.min(1, today / goal)
  const dueCount = dueReviewKeys(progress).length
  const savedLessons = Object.keys(progress.bookmarks)
    .map((id) => lessonById(id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  const exportFile = () => {
    const data = exportProgress()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `stanzin-progress-${todayKey()}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setMessage('Progress file saved to your Downloads folder.')
  }

  const importFile = async (file: File) => {
    try {
      const text = await file.text()
      importProgress(JSON.parse(text))
      setMessage('Progress restored from the file.')
    } catch (error) {
      setMessage(
        error instanceof SyntaxError
          ? 'That file is not valid JSON.'
          : error instanceof Error
            ? error.message
            : 'Could not read that file.'
      )
    }
  }

  const ring = 2 * Math.PI * 34

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-9 sm:px-6">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
        Progress
      </h1>
      {user ? (
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-dim">
          Signed in as <strong className="font-semibold text-ink">{user.name}</strong> ({user.email}).
          Your progress is saved to this account in this browser and tracked day by day.
        </p>
      ) : (
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-dim">
          You are browsing as a guest. Progress is saved in this browser only.{' '}
          <button
            type="button"
            onClick={() => openLoginScreen()}
            className="font-medium text-accent hover:underline"
          >
            Log in or sign up
          </button>{' '}
          to keep a personal, day-by-day record.
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Lessons completed', String(done)],
          ['Of the course', `${pct}%`],
          ['Lessons left', String(Math.max(TOTAL_LESSONS - done, 0))],
          ['Material read', `${Math.round(minutesDone / 60)}h`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-panel p-4">
            <p className="text-xl font-bold tracking-[-0.02em] text-ink">{value}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-dim">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative h-[84px] w-[84px] shrink-0">
            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--line)" strokeWidth="7" />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke={goalPct >= 1 ? 'var(--green)' : 'var(--accent)'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ring}
                strokeDashoffset={ring * (1 - goalPct)}
                className="transition-all"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[17px] font-bold leading-none text-ink">{today}</span>
              <span className="text-[10px] text-dim">of {goal}</span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-[13.5px] font-semibold text-ink">Today&apos;s goal</h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-dim">
              {today >= goal
                ? `Goal reached for today. ${today} study items done.`
                : `${goal - today} more to reach today's goal. Lessons and quiz answers count.`}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11.5px] text-dim">Daily goal:</span>
              {GOAL_CHOICES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDailyGoal(value)}
                  aria-pressed={goal === value}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[11.5px] transition',
                    goal === value
                      ? 'border-accent bg-[var(--accent-soft)] font-semibold text-accent'
                      : 'border-line text-dim hover:text-ink'
                  )}
                >
                  {value} items
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={50}
                value={goal}
                onChange={(event) => {
                  const value = Number(event.target.value)
                  if (Number.isFinite(value) && value >= 1) setDailyGoal(value)
                }}
                aria-label="Daily goal in study items"
                className="h-7 w-16 rounded-lg border border-line bg-canvas px-2 text-[12px] text-ink outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[13.5px] font-semibold text-ink">Daily activity</h2>
            <p className="text-[11.5px] text-dim">
              Lessons and quiz answers on each of the last 7 days
            </p>
          </div>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
              streak > 0
                ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--warm)]'
                : 'border-line text-dim'
            )}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
          </span>
        </div>

        <div className="mt-4 flex items-end gap-2.5">
          {days.map((day) => (
            <div
              key={day.key}
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
              title={`${day.key}: ${day.count} item${day.count === 1 ? '' : 's'} completed`}
            >
              <span className="font-mono text-[10px] text-dim">{day.count > 0 ? day.count : ''}</span>
              <div className="flex h-24 w-full items-end">
                <span
                  className={cn(
                    'block w-full rounded-t-md transition-all',
                    day.count === 0
                      ? 'bg-line'
                      : day.count >= goal
                        ? 'bg-[var(--green)]'
                        : 'bg-accent',
                    day.isToday && 'ring-1 ring-accent ring-offset-1 ring-offset-panel'
                  )}
                  style={{
                    height:
                      day.count > 0 ? `${Math.max(12, Math.round((day.count / peak) * 100))}%` : '4px',
                  }}
                />
              </div>
              <span
                className={cn(
                  'text-[10px]',
                  day.isToday ? 'font-semibold text-ink' : 'text-dim'
                )}
              >
                {day.label.slice(0, 2)}
              </span>
              <span className="font-mono text-[9.5px] text-dim">{day.key.slice(8)}</span>
            </div>
          ))}
        </div>

        <p className="mt-3 text-[11.5px] text-dim">
          Active days: <strong className="font-semibold text-ink">{activeDays}</strong>. Green bars
          are days that reached your goal. Complete one lesson or question today to keep the streak
          going.
        </p>
        {dueCount > 0 && (
          <p className="mt-2 text-[11.5px] text-dim">
            <Link to="/revision" className="font-medium text-accent hover:underline">
              {dueCount} question{dueCount === 1 ? '' : 's'} ready for revision →
            </Link>
          </p>
        )}
      </section>

      <section className="mt-6 rounded-xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
            <Bookmark className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Saved lessons
          </h2>
          <span className="text-[11.5px] text-dim">{savedLessons.length} saved</span>
        </div>
        {savedLessons.length === 0 ? (
          <p className="px-4 py-4 text-[12.5px] leading-relaxed text-dim">
            No saved lessons yet. Open a lesson and press Save to keep it here with your notes.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {savedLessons.map(({ lesson, module }) => (
              <li key={lesson.id} className="flex items-start gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/lesson/${lesson.id}`}
                    className="text-[13px] font-medium text-ink hover:text-accent"
                  >
                    {lesson.title}
                  </Link>
                  <p className="text-[11px] text-dim">
                    {module.num} · {module.title}
                  </p>
                  {progress.notes[lesson.id] && (
                    <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-dim">
                      {progress.notes[lesson.id]}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(lesson.id)}
                  className="shrink-0 rounded-md border border-line px-2 py-1 text-[11px] text-dim transition hover:text-ink"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6 overflow-hidden rounded-xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-[13.5px] font-semibold text-ink">By module</h2>
          <span className="text-[11.5px] text-dim">{COURSE.modules.length} modules</span>
        </div>

        <div className="divide-y divide-line">
          {COURSE.modules.map((module) => {
            const finished = module.lessons.filter((lesson) => progress.done[lesson.id]).length
            const modulePct = Math.round((finished / module.lessons.length) * 100)
            const track = trackFor(module)

            return (
              <div key={module.id} className="flex items-center gap-4 px-4 py-2.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: track.color }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <Link
                      to={`/lesson/${module.lessons[0].id}`}
                      className="truncate text-[12.5px] font-medium text-ink hover:text-accent"
                    >
                      {module.num} · {module.title}
                    </Link>
                    <span className="text-[11px] text-dim">
                      {finished} of {module.lessons.length}
                    </span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${modulePct}%`, background: track.color }}
                    />
                  </div>
                </div>
                <span className="w-9 shrink-0 text-right font-mono text-[11px] text-dim">
                  {modulePct}%
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-line bg-panel p-4">
        <h2 className="text-[13.5px] font-semibold text-ink">Backup progress</h2>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-dim">
          Progress is stored in this browser only. Export a file to keep a copy, and import it later
          or on another computer.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={exportFile} className="btn px-3 py-1.5 text-[12.5px]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export progress
          </button>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="btn px-3 py-1.5 text-[12.5px]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import progress
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
              event.target.value = ''
            }}
          />
        </div>
        {message && <p className="mt-2 text-[11.5px] text-dim">{message}</p>}
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {resume && (
          <Link to={`/lesson/${resume.id}`} className="btn btn-primary text-[12.5px]">
            Continue: {resume.title} →
          </Link>
        )}
        <Link to="/revision" className="btn text-[12.5px]">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Revision
        </Link>
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Reset all saved progress for this account?')) resetProgress()
          }}
          className="btn text-[12.5px]"
        >
          Reset progress
        </button>
      </div>
    </div>
  )
}

import { Link, useSearchParams } from 'react-router-dom'

import { TOTAL_LESSONS, TRACKS, lessonsFor, modulesFor, trackFor } from '@/lib/content'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export function Learn() {
  const [params] = useSearchParams()
  const trackId = params.get('track')
  const activeTrack = TRACKS.find((track) => track.id === trackId) ?? null
  const visibleTracks = activeTrack ? [activeTrack] : TRACKS
  const progress = useProgress()

  const visibleLessons = visibleTracks.reduce<number>(
    (sum, track) => sum + lessonsFor(track.id).length,
    0
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-9 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
            {activeTrack ? activeTrack.label : 'All lessons'}
          </h1>
          <p className="mt-1.5 text-[13.5px] text-dim">
            {visibleLessons} lessons across{' '}
            {visibleTracks.reduce<number>((sum, track) => sum + modulesFor(track.name).length, 0)}{' '}
            modules. Choose a subject, or work through a track from beginner to advanced.
          </p>
        </div>
        <p className="text-[12px] text-dim">
          {TOTAL_LESSONS} lessons in total
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to="/learn"
          className={cn(
            'rounded-full border px-3 py-1.5 text-[12.5px] transition',
            activeTrack
              ? 'border-line text-dim hover:text-ink'
              : 'border-accent bg-[var(--accent-soft)] font-semibold text-accent'
          )}
        >
          All subjects
        </Link>
        {TRACKS.map((track) => (
          <Link
            key={track.id}
            to={`/learn?track=${track.id}`}
            className={cn(
              'rounded-full border px-3 py-1.5 text-[12.5px] transition',
              activeTrack?.id === track.id
                ? 'border-accent bg-[var(--accent-soft)] font-semibold text-accent'
                : 'border-line text-dim hover:text-ink'
            )}
          >
            {track.label}
          </Link>
        ))}
      </div>

      {visibleTracks.map((track) => {
        const modules = modulesFor(track.name)
        if (!modules.length) return null
        const count = modules.reduce((sum, module) => sum + module.lessons.length, 0)

        return (
          <section key={track.id} className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="flex items-center gap-2 text-[17px] font-bold text-ink">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: track.color }}
                    aria-hidden="true"
                  />
                  {track.label}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-dim">
                  {modules.length} modules · {count} lessons · {track.blurb}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {modules.map((module) => {
                const done = module.lessons.filter((lesson) => progress.done[lesson.id]).length
                return (
                  <section key={module.id} className="rounded-xl border border-line bg-panel">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-dim">{module.num}</span>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]',
                              module.tier === 'Beginner' &&
                                'border-[var(--green)] bg-[var(--green-soft)] text-[var(--green)]',
                              module.tier === 'Intermediate' &&
                                'border-accent bg-[var(--accent-soft)] text-accent',
                              module.tier === 'Advanced' &&
                                'border-[var(--warm)] bg-[var(--warm-soft)] text-warm'
                            )}
                          >
                            {module.tier}
                          </span>
                          <span className="text-[11px] text-dim">
                            {done}/{module.lessons.length}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-[15.5px] font-semibold text-ink">
                          {module.title}
                        </h3>
                        <p className="mt-0.5 max-w-2xl text-[12.5px] leading-relaxed text-dim">
                          {module.blurb}
                        </p>
                      </div>
                      <Link
                        to={`/lesson/${module.lessons[0].id}`}
                        className="btn px-3 py-1.5 text-[12.5px]"
                      >
                        Start module
                      </Link>
                    </div>

                    <ol className="divide-y divide-line">
                      {module.lessons.map((lesson, index) => {
                        const complete = Boolean(progress.done[lesson.id])
                        return (
                          <li key={lesson.id}>
                            <Link
                              to={`/lesson/${lesson.id}`}
                              className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-raise"
                            >
                              <span className="w-6 shrink-0 font-mono text-[11px] text-dim">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span
                                className={cn(
                                  'min-w-0 flex-1 truncate text-[13.5px]',
                                  complete ? 'text-dim' : 'text-ink'
                                )}
                              >
                                {lesson.title}
                              </span>
                              <span className="shrink-0 text-[11px] text-dim">
                                {lesson.minutes ?? 6} min
                              </span>
                              {complete && (
                                <span className="shrink-0 text-[var(--green)]" aria-label="Completed">
                                  ✓
                                </span>
                              )}
                            </Link>
                          </li>
                        )
                      })}
                    </ol>
                  </section>
                )
              })}
            </div>
          </section>
        )
      })}

      {!activeTrack && (
        <p className="mt-8 text-[12px] text-dim">
          Every track ends in interview-shaped material: complexity, trade-offs and the reason
          behind each design choice. Read one lesson, then try the matching quiz in{' '}
          <Link to="/practice" className="text-accent hover:underline">
            Practice
          </Link>
          .
        </p>
      )}
    </div>
  )
}

import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react'

import {
  COURSE,
  LESSONS,
  TOTAL_LESSONS,
  TOTAL_MINUTES,
  TOTAL_QUESTIONS,
  TRACKS,
  modulesFor,
} from '@/lib/content'
import { todayKey, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import type { Module } from '@/types/content'

function tierClass(tier: string) {
  const key = tier.toLowerCase()
  if (key === 'beginner') return 'chip chip-beginner'
  if (key === 'intermediate') return 'chip chip-intermediate'
  return 'chip chip-advanced'
}

export function ModuleCard({ module }: { module: Module }) {
  const progress = useProgress()
  const done = module.lessons.filter((lesson) => progress.done[lesson.id]).length
  const pct = Math.round((done / module.lessons.length) * 100)
  const minutes = module.lessons.reduce((sum, lesson) => sum + (lesson.minutes ?? 0), 0)

  return (
    <Link
      to={`/lesson/${module.lessons[0].id}`}
      className="group flex flex-col rounded-xl border border-line bg-panel p-4 transition hover:-translate-y-0.5 hover:border-dim hover:shadow-[var(--shadow)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-dim">{module.num}</span>
        <span className={tierClass(module.tier)}>{module.tier}</span>
      </div>
      <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-ink group-hover:text-accent">
        {module.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-dim">{module.blurb}</p>
      <div className="mt-auto flex items-center justify-between pt-3 text-[11px] text-dim">
        <span>
          {module.lessons.length} lesson{module.lessons.length === 1 ? '' : 's'} · {minutes} min
        </span>
        <span className="font-mono">{pct}%</span>
      </div>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
        <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </Link>
  )
}

export function Home() {
  const progress = useProgress()
  const done = LESSONS.filter((entry) => progress.done[entry.lesson.id]).length
  const resume = progress.last ? LESSONS.find((entry) => entry.lesson.id === progress.last) : null
  const start = resume ?? LESSONS[0]
  const today = progress.days[todayKey()] ?? 0
  const goal = progress.goal
  const goalPct = Math.min(100, Math.round((today / goal) * 100))

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6">
      <section className="relative overflow-hidden rounded-2xl border border-line bg-panel px-6 py-10 sm:px-10 sm:py-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-[var(--warm)] blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1 text-[10.5px] font-medium uppercase tracking-[0.18em] text-dim">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            4 subjects · {TOTAL_LESSONS} lessons · beginner to advanced
          </span>

          <h1 className="mt-5 max-w-3xl text-[clamp(2rem,5vw,3.35rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink">
            Learn the whole stack,{' '}
            <em className="not-italic text-accent">one diagram at a time</em>.
          </h1>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-dim">
            JavaScript, DSA, system design and computer networks — short visual steps, real
            code, and the trade-offs spelled out. Read a little, practise a little,
            repeat. Every lesson builds the reasoning you need in an interview.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {TRACKS.map((track) => (
              <Link
                key={track.id}
                to={`/learn?track=${track.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 text-[12px] text-dim transition hover:border-accent hover:text-ink"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: track.color }}
                  aria-hidden="true"
                />
                {track.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/lesson/${start.lesson.id}`} className="btn btn-primary">
              {resume ? 'Continue learning' : 'Start learning'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/practice" className="btn">
              Practice a quiz
            </Link>
            <Link to="/learn" className="btn btn-ghost">
              Browse all {TOTAL_LESSONS} lessons
            </Link>
          </div>

          <dl className="mt-9 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-[12.5px] text-dim sm:grid-cols-5">
            <div>
              <dt>Lessons</dt>
              <dd className="mt-0.5 text-lg font-semibold text-ink">{TOTAL_LESSONS}</dd>
            </div>
            <div>
              <dt>Modules</dt>
              <dd className="mt-0.5 text-lg font-semibold text-ink">{COURSE.modules.length}</dd>
            </div>
            <div>
              <dt>Subjects</dt>
              <dd className="mt-0.5 text-lg font-semibold text-ink">{TRACKS.length}</dd>
            </div>
            <div>
              <dt>Quiz questions</dt>
              <dd className="mt-0.5 text-lg font-semibold text-ink">{TOTAL_QUESTIONS}</dd>
            </div>
            <div>
              <dt>Reading</dt>
              <dd className="mt-0.5 text-lg font-semibold text-ink">
                {Math.round(TOTAL_MINUTES / 60)}h
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex items-center gap-3 text-[12.5px] text-dim">
            <span className="font-mono">{done}</span> lessons complete in this browser
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line sm:max-w-xs">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${TOTAL_LESSONS ? Math.round((done / TOTAL_LESSONS) * 100) : 0}%` }}
              />
            </span>
          </div>
        </div>
      </section>

      {resume && (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel px-6 py-5">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-dim">
              <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Continue where you left off
            </p>
            <p className="mt-1.5 text-[16px] font-semibold leading-snug text-ink">
              {resume.lesson.title}
            </p>
            <p className="mt-0.5 text-[12px] text-dim">
              {resume.module.num} · {resume.module.title} · {resume.lesson.minutes ?? 6} min
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[140px]">
              <p className="text-[11.5px] text-dim">
                Today: <strong className="font-semibold text-ink">{today}</strong> of {goal} items
              </p>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${goalPct}%` }}
                />
              </span>
            </div>
            <Link to={`/lesson/${resume.lesson.id}`} className="btn btn-primary text-[13px]">
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-[-0.01em] text-ink">Choose a subject</h2>
            <p className="mt-1 text-[13px] text-dim">
              Four tracks, each beginner to advanced. Every lesson has a diagram, code where it
              matters, and a key-facts panel.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {TRACKS.map((track, index) => {
            const modules = modulesFor(track.name)
            const lessons = modules.reduce((sum, module) => sum + module.lessons.length, 0)
            const completed = modules.reduce(
              (sum, module) =>
                sum + module.lessons.filter((lesson) => progress.done[lesson.id]).length,
              0
            )
            const pct = lessons ? Math.round((completed / lessons) * 100) : 0

            return (
              <article
                key={track.id}
                className="flex flex-col rounded-xl border border-line bg-panel p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-dim">
                    0{index + 1}
                  </span>
                  <span className="text-[11px] text-dim">
                    {modules.length} modules · {lessons} lessons
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-semibold text-ink">
                  <span
                    className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
                    style={{ background: track.color }}
                    aria-hidden="true"
                  />
                  {track.label}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-dim">{track.blurb}</p>

                <ul className="mt-3 space-y-1 text-[12.5px] text-dim">
                  {track.topics.map((topic) => (
                    <li key={topic} className="flex gap-2">
                      <span className="text-accent" aria-hidden="true">›</span>
                      {topic}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between text-[11px] text-dim">
                    <span>
                      {completed} / {lessons} done
                    </span>
                    <span className="font-mono">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${pct}%`, background: track.color }}
                    />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      to={`/learn?track=${track.id}`}
                      className="btn btn-sm px-3 py-1.5 text-[12.5px]"
                    >
                      Start learning <span aria-hidden="true">→</span>
                    </Link>
                    <Link
                      to="/practice"
                      className="text-[12.5px] text-dim transition hover:text-ink"
                    >
                      Practice
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {TRACKS.map((track) => {
        const modules = modulesFor(track.name)
        if (!modules.length) return null

        return (
          <section key={track.id} className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-[-0.01em] text-ink">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: track.color }}
                    aria-hidden="true"
                  />
                  {track.label}
                </h2>
                <p className="mt-1 max-w-xl text-[13px] text-dim">{track.blurb}</p>
              </div>
              <Link
                to={`/learn?track=${track.id}`}
                className="text-[12.5px] font-medium text-accent transition hover:opacity-80"
              >
                All {modules.length} modules →
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {modules.slice(0, 3).map((module) => (
                <ModuleCard key={module.id} module={module} />
              ))}
            </div>
          </section>
        )
      })}

      <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel px-6 py-7">
        <div>
          <h2 className="text-lg font-bold text-ink">Ten minutes is enough to start.</h2>
          <p className="mt-1 text-[13px] text-dim">
            Pick the next lesson, read one step, and answer one question. The rest follows.
          </p>
        </div>
        <Link to={`/lesson/${start.lesson.id}`} className="btn btn-primary">
          {resume ? 'Continue' : 'Start'} → 
        </Link>
      </section>
    </div>
  )
}

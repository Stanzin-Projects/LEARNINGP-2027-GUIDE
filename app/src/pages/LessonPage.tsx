import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronRight } from 'lucide-react'

import { CodeBlock } from '@/components/CodeBlock'
import { Playground } from '@/components/Playground'
import { Prose } from '@/components/Prose'
import { Viz } from '@/components/Viz'
import { LESSONS, lessonById, trackFor } from '@/lib/content'
import { markDone, markVisited, setNote, toggleBookmark, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export function LessonPage() {
  const { pathname } = useLocation()
  const id = decodeURIComponent(pathname.replace(/^\/lesson\//, ''))
  const navigate = useNavigate()
  const progress = useProgress()
  const entry = id ? lessonById(id) : undefined
  const [step, setStep] = useState(0)

  useEffect(() => {
    setStep(0)
    if (id) markVisited(id)
  }, [id])

  const total = entry?.lesson.steps.length ?? 0
  const current = entry?.lesson.steps[step]
  const nextLesson = useMemo(() => {
    if (!entry) return null
    const index = LESSONS.findIndex((item) => item.lesson.id === entry.lesson.id)
    return LESSONS[index + 1] ?? null
  }, [entry])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (event.key === 'ArrowRight') setStep((value) => Math.min(value + 1, Math.max(total - 1, 0)))
      if (event.key === 'ArrowLeft') setStep((value) => Math.max(value - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (!entry) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-bold text-ink">Lesson not found</h1>
        <p className="mt-2 text-sm text-dim">That lesson does not exist. Try the index.</p>
        <Link to="/learn" className="btn btn-primary mt-5">
          All lessons
        </Link>
      </div>
    )
  }

  if (!current) return null

  const { module, lesson, index: lessonIndex } = entry
  const track = trackFor(module)
  const complete = Boolean(progress.done[lesson.id])
  const saved = Boolean(progress.bookmarks[lesson.id])
  const note = progress.notes[lesson.id] ?? ''
  const done = Boolean(current)
  const currentCode = current.code
    ? typeof current.code === 'string'
      ? current.code
      : current.code.text
    : undefined

  const finish = () => {
    markDone(lesson.id)
    if (step < total - 1) setStep(step + 1)
    else if (nextLesson) navigate(`/lesson/${nextLesson.lesson.id}`)
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pb-8 pt-7 sm:px-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-dim" aria-label="Breadcrumb">
          <Link to="/learn" className="hover:text-ink">
            Learn
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/learn?track=${track.id}`} className="hover:text-ink">
            {track.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-mono">
            {module.num} · {module.title}
          </span>
          <span aria-hidden="true">/</span>
          <span>
            Lesson {lessonIndex + 1} of {module.lessons.length}
          </span>
        </nav>

        <header className="mt-4 border-b border-line pb-5">
          <div className="flex flex-wrap items-center gap-2">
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
            <span className="text-[11.5px] text-dim">{lesson.minutes ?? 6} min</span>
            <span className="text-[11.5px] text-dim">{total} steps</span>
            {complete && (
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--green)]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" /> completed
              </span>
            )}
            <span className="ml-auto hidden font-mono text-[10.5px] text-dim sm:inline">
              ← → to step
            </span>
            <button
              type="button"
              onClick={() => toggleBookmark(lesson.id)}
              aria-pressed={saved}
              title={saved ? 'Remove from saved lessons' : 'Save this lesson'}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition',
                saved
                  ? 'border-accent bg-[var(--accent-soft)] font-medium text-accent'
                  : 'border-line text-dim hover:text-ink'
              )}
            >
              <Bookmark className={cn('h-3.5 w-3.5', saved && 'fill-current')} aria-hidden="true" />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>

          <h1 className="mt-3 text-[clamp(1.55rem,3.6vw,2.15rem)] font-extrabold leading-[1.15] tracking-[-0.02em] text-ink">
            {lesson.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-dim">
            {lesson.summary}
          </p>
        </header>

        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Steps">
          {lesson.steps.map((item, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === step}
              onClick={() => setStep(index)}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] transition',
                index === step
                  ? 'border-accent bg-[var(--accent-soft)] text-accent'
                  : index < step
                    ? 'border-line text-dim'
                    : 'border-line text-dim hover:text-ink'
              )}
            >
              <span className="font-mono text-[10px]">{index + 1}</span>
              {item.title}
            </button>
          ))}
        </div>

        {done && (
          <article className="mt-6">
            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-dim">
              <span>
                Step {step + 1} / {total}
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 font-medium">
                {current.kind ?? 'Concept'}
              </span>
            </div>

            <h2 className="mt-2 text-[1.3rem] font-bold leading-snug tracking-[-0.01em] text-ink">
              {current.title}
            </h2>

            <div className="mt-3">
              <Prose text={current.body} />
            </div>

            {current.code && <CodeBlock code={current.code} />}

            {track.id === 'javascript' && (
              <Playground key={`${lesson.id}:${step}`} starter={currentCode} />
            )}

            {current.viz && <Viz viz={current.viz} />}

            {current.callout && (
              <div
                className={cn(
                  'mt-5 rounded-lg border-l-[3px] py-3 pl-4 pr-3',
                  current.callout.kind === 'gotcha'
                    ? 'border-[var(--red)] bg-[var(--red-soft)]'
                    : current.callout.kind === 'tip'
                      ? 'border-[var(--green)] bg-[var(--green-soft)]'
                      : 'border-accent bg-[var(--accent-soft)]'
                )}
              >
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-dim">
                  {current.callout.label ?? 'Notice'}
                </p>
                <p
                  className="mt-1 text-[13.5px] leading-relaxed text-ink"
                  dangerouslySetInnerHTML={{ __html: current.callout.text }}
                />
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setStep((value) => Math.max(value - 1, 0))}
                disabled={step === 0}
                className="btn text-[12.5px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back
              </button>

              <span className="flex-1" />

              {!complete ? (
                <button type="button" onClick={finish} className="btn btn-primary text-[12.5px]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {step < total - 1 ? 'Mark complete' : 'Complete lesson'}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--green)]">
                  <Check className="h-4 w-4" aria-hidden="true" /> Completed
                </span>
              )}

              {step < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => Math.min(value + 1, total - 1))}
                  className="btn btn-primary text-[12.5px]"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : nextLesson ? (
                <Link
                  to={`/lesson/${nextLesson.lesson.id}`}
                  className="btn btn-primary text-[12.5px]"
                >
                  Next lesson <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : (
                <Link to="/learn" className="btn text-[12.5px]">
                  Finish track <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {current.kind && step < total - 1 && (
              <p className="mt-3 text-[11.5px] text-dim">
                Next up: {lesson.steps[step + 1].title}
              </p>
            )}
          </article>
        )}
      </div>

      <aside className="space-y-4 lg:pt-2">
        <section className="rounded-xl border border-line bg-panel p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
            In this module
          </p>
          <h2 className="mt-1 text-[13.5px] font-semibold leading-snug text-ink">
            {module.num} · {module.title}
          </h2>
          <ol className="mt-2.5 space-y-0.5">
            {module.lessons.map((item, index) => {
              const active = item.id === lesson.id
              const finished = Boolean(progress.done[item.id])
              return (
                <li key={item.id}>
                  <Link
                    to={`/lesson/${item.id}`}
                    className={cn(
                      'flex items-start gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-snug transition',
                      active
                        ? 'bg-raise font-medium text-ink'
                        : 'text-dim hover:bg-raise hover:text-ink'
                    )}
                  >
                    <span className="mt-0.5 font-mono text-[10px]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1">{item.title}</span>
                    {finished && (
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--green)]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="rounded-xl border border-line bg-panel p-4">
          <label className="block">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
              My note
            </span>
            <textarea
              value={note}
              onChange={(event) => setNote(lesson.id, event.target.value)}
              rows={4}
              placeholder="Write a short note for yourself…"
              className="mt-2 w-full resize-y rounded-lg border border-line bg-canvas px-3 py-2 text-[12.5px] leading-relaxed text-ink outline-none placeholder:text-dim focus:border-accent"
            />
          </label>
          <p className="mt-1.5 text-[11px] text-dim">
            Notes save as you type. Find them in Progress → Saved lessons.
          </p>
        </section>

        {lesson.ref && (
          <section className="rounded-xl border border-line bg-panel p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
              {lesson.ref.title ?? 'Complexity'}
            </p>
            <dl className="mt-2 space-y-1.5 text-[12px]">
              {lesson.ref.complexity.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-dim">{label}</dt>
                  <dd className="text-right font-mono text-[11.5px] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {lesson.ref.note && (
              <p className="mt-3 border-t border-line pt-2.5 text-[11.5px] leading-relaxed text-dim">
                {lesson.ref.note}
              </p>
            )}
          </section>
        )}

        <section className="rounded-xl border border-line bg-panel p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
            Course map
          </p>
          <div className="mt-2 space-y-1.5 text-[12px] text-dim">
            <Link to="/practice" className="block hover:text-ink">
              Practice the matching quiz →
            </Link>
            <Link to="/revision" className="block hover:text-ink">
              Revise wrong answers and key points →
            </Link>
            <Link to="/cheatsheets" className="block hover:text-ink">
              Cheatsheets for this track →
            </Link>
            <Link to="/challenges" className="block hover:text-ink">
              Challenges with hints →
            </Link>
          </div>
        </section>

        {nextLesson && (
          <Link
            to={`/lesson/${nextLesson.lesson.id}`}
            className="block rounded-xl border border-line bg-panel p-4 transition hover:border-accent"
          >
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
              Up next
            </p>
            <p className="mt-1 text-[13px] font-medium leading-snug text-ink">
              {nextLesson.lesson.title}
            </p>
            <p className="mt-1 flex items-center gap-1 text-[11.5px] text-dim">
              {nextLesson.module.num} · {nextLesson.module.title}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </p>
          </Link>
        )}
      </aside>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle2, RotateCcw, Timer } from 'lucide-react'

import { QuizQuestionCard } from '@/components/QuizQuestionCard'
import { LESSONS, trackFor } from '@/lib/content'
import { dueReviewKeys, todayKey, useProgress } from '@/lib/progress'
import { questionByKey } from '@/lib/quiz'

export function Revision() {
  const progress = useProgress()
  const due = dueReviewKeys(progress)
    .map((key) => questionByKey(key))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  const finished = LESSONS.filter((entry) => progress.done[entry.lesson.id])
  const upcoming = Object.entries(progress.review)
    .filter(([, record]) => record.due > todayKey())
    .sort((a, b) => a[1].due.localeCompare(b[1].due))

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-9 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
            Revision
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-dim">
            Wrong answers come back after 1, 3 and 7 days. Answer them right each time and they
            leave the list. Read the key points of lessons you finished to keep them fresh.
          </p>
        </div>
        <Link to="/interview" className="btn text-[12.5px]">
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          Interview test
        </Link>
      </div>

      <section className="mt-6 rounded-xl border border-line bg-panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[14.5px] font-semibold text-ink">
            <RotateCcw className="h-4 w-4 text-accent" aria-hidden="true" />
            Due today
          </h2>
          <span className="text-[11.5px] text-dim">
            {due.length} question{due.length === 1 ? '' : 's'}
            {upcoming.length > 0 ? ` · ${upcoming.length} later` : ''}
          </span>
        </div>

        {due.length > 0 ? (
          <div className="mt-4">
            {due.map((entry) => (
              <QuizQuestionCard
                key={`${entry.key}:${progress.review[entry.key]?.box ?? 0}`}
                question={entry.question}
                index={entry.index}
                qkey={entry.key}
                fresh
              />
            ))}
          </div>
        ) : (
          <p className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-dim">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--green)]" aria-hidden="true" />
            Nothing due right now. Answer questions in{' '}
            <Link to="/practice" className="font-medium text-accent hover:underline">
              Practice
            </Link>{' '}
            to build your review list. Wrong answers show up here straight away.
          </p>
        )}
      </section>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-ink">
              <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
              Key points from finished lessons
            </h2>
            <p className="mt-1 text-[12.5px] text-dim">
              {finished.length} lesson{finished.length === 1 ? '' : 's'} done. Open one to read
              its main points again.
            </p>
          </div>
        </div>

        {finished.length === 0 ? (
          <p className="mt-4 rounded-xl border border-line bg-panel px-4 py-5 text-[13px] text-dim">
            No finished lessons yet. Mark a lesson complete, then its key points appear here.
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {finished.map(({ module, lesson }) => {
              const track = trackFor(module)
              const points = lesson.steps
                .map((step) => ({
                  title: step.title,
                  callout: step.callout?.text,
                }))
                .slice(0, 5)
              return (
                <details key={lesson.id} className="group rounded-xl border border-line bg-panel">
                  <summary className="flex cursor-pointer flex-wrap items-center gap-2.5 px-4 py-3">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: track.color }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-[13.5px] font-semibold text-ink">
                      {lesson.title}
                    </span>
                    <span className="font-mono text-[11px] text-dim">
                      {module.num} · {module.title}
                    </span>
                  </summary>
                  <div className="border-t border-line px-4 pb-4 pt-3">
                    <p className="text-[13px] leading-relaxed text-ink">{lesson.summary}</p>
                    <ol className="mt-2.5 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-dim">
                      {points.map((point, index) => (
                        <li key={index}>
                          <span className="font-medium text-ink">{point.title}</span>
                          {point.callout && (
                            <span
                              className="block"
                              dangerouslySetInnerHTML={{ __html: point.callout }}
                            />
                          )}
                        </li>
                      ))}
                    </ol>
                    <Link
                      to={`/lesson/${lesson.id}`}
                      className="mt-3 inline-block text-[12.5px] font-medium text-accent hover:underline"
                    >
                      Open the lesson again →
                    </Link>
                  </div>
                </details>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

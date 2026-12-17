import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, RotateCcw, Timer, X } from 'lucide-react'

import { recordAnswer } from '@/lib/progress'
import { QUESTIONS, shuffle, type QuestionEntry } from '@/lib/quiz'
import { cn } from '@/lib/utils'

const TEST_SIZE = 10
const TEST_SECONDS = 10 * 60

type Result = {
  entry: QuestionEntry
  chosen: number | null
  correct: boolean
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function makeTest() {
  return shuffle(QUESTIONS).slice(0, TEST_SIZE)
}

export function Interview() {
  const [phase, setPhase] = useState<'test' | 'result'>('test')
  const [round, setRound] = useState(0)
  const test = useMemo(() => makeTest(), [round])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeLeft, setTimeLeft] = useState(TEST_SECONDS)
  const [results, setResults] = useState<Result[]>([])
  const submitted = useRef(false)

  const submit = (finalAnswers: Record<string, number>) => {
    if (submitted.current) return
    submitted.current = true
    const computed: Result[] = test.map((entry) => {
      const chosen = finalAnswers[entry.key]
      const picked = chosen === undefined ? null : chosen
      const correct = picked !== null && picked === entry.question.answer
      if (picked !== null) recordAnswer(entry.key, picked, correct)
      return { entry, chosen: picked, correct }
    })
    setResults(computed)
    setPhase('result')
  }

  useEffect(() => {
    if (phase !== 'test') return
    if (timeLeft <= 0) {
      submit(answers)
      return
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase])

  const restart = () => {
    submitted.current = false
    setAnswers({})
    setTimeLeft(TEST_SECONDS)
    setResults([])
    setPhase('test')
    setRound((value) => value + 1)
  }

  if (phase === 'test') {
    const answeredCount = Object.keys(answers).length
    const low = timeLeft <= 60

    return (
      <div className="mx-auto w-full max-w-3xl px-4 pb-8 pt-9 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
              Interview test
            </h1>
            <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-dim">
              {test.length} mixed questions from all subjects. No answers are shown until you
              submit. You have {TEST_SECONDS / 60} minutes.
            </p>
          </div>
          <div
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[14px] font-semibold',
              low
                ? 'border-[var(--red)] bg-[var(--red-soft)] text-[var(--red)]'
                : 'border-line bg-panel text-ink'
            )}
            aria-live="polite"
          >
            <Timer className="h-4 w-4" aria-hidden="true" />
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="sticky top-[62px] z-10 mt-4 flex items-center gap-3 rounded-xl border border-line bg-canvas/95 px-4 py-2.5 backdrop-blur">
          <span className="text-[12px] text-dim">
            Answered <strong className="font-semibold text-ink">{answeredCount}</strong> of{' '}
            {test.length}
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
            <span
              className="block h-full rounded-full bg-accent transition-all"
              style={{ width: `${(answeredCount / Math.max(test.length, 1)) * 100}%` }}
            />
          </span>
          <button
            type="button"
            onClick={() => submit(answers)}
            className="btn btn-primary px-3 py-1.5 text-[12.5px]"
          >
            Submit test
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {test.map((entry, questionIndex) => (
            <section key={entry.key} className="rounded-xl border border-line bg-panel p-5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-dim">
                Question {questionIndex + 1} · {entry.trackName}
              </p>
              <p
                className="mt-1 text-[13.5px] leading-relaxed text-ink [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-canvas [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em]"
                dangerouslySetInnerHTML={{ __html: entry.question.q }}
              />
              <div className="mt-2.5 grid gap-1.5">
                {entry.question.options.map((option, optionIndex) => {
                  const picked = answers[entry.key] === optionIndex
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      onClick={() =>
                        setAnswers((value) => ({ ...value, [entry.key]: optionIndex }))
                      }
                      aria-pressed={picked}
                      className={cn(
                        'flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] transition',
                        picked
                          ? 'border-accent bg-[var(--accent-soft)] font-medium text-ink'
                          : 'border-line text-ink hover:border-accent hover:bg-raise'
                      )}
                    >
                      <span className="mt-0.5 font-mono text-[10.5px]">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="flex-1" dangerouslySetInnerHTML={{ __html: option }} />
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={() => submit(answers)} className="btn btn-primary">
            Submit test
          </button>
        </div>
      </div>
    )
  }

  const score = results.filter((result) => result.correct).length
  const pct = results.length ? Math.round((score / results.length) * 100) : 0
  const weakTracks = new Map<string, number>()
  const weakModules = new Map<string, number>()
  for (const result of results) {
    if (result.correct) continue
    weakTracks.set(result.entry.trackName, (weakTracks.get(result.entry.trackName) ?? 0) + 1)
    const moduleName = result.entry.module
      ? `${result.entry.module.num} · ${result.entry.module.title}`
      : result.entry.quizTitle
    weakModules.set(moduleName, (weakModules.get(moduleName) ?? 0) + 1)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-8 pt-9 sm:px-6">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
        Test result
      </h1>
      <p className="mt-1.5 text-[13.5px] text-dim">Your answers are saved and added to the review list.</p>

      <section className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-panel p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-dim">Score</p>
          <p className="mt-1 text-3xl font-extrabold tracking-[-0.02em] text-ink">
            {score} / {results.length}
          </p>
          <p className="mt-0.5 text-[12.5px] text-dim">
            {pct}% correct{timeLeft <= 0 ? ' · time ran out' : ''}
          </p>
        </div>
        <button type="button" onClick={restart} className="btn btn-primary">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Take another test
        </button>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-panel p-5">
        <h2 className="text-[14.5px] font-semibold text-ink">Weak topics</h2>
        {weakModules.size === 0 ? (
          <p className="mt-2 text-[13px] text-dim">No weak topics. Every answer was correct.</p>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...weakTracks.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([name, count]) => (
                  <span
                    key={name}
                    className="rounded-full border border-[var(--warm)] bg-[var(--warm-soft)] px-3 py-1 text-[12px] font-medium text-warm"
                  >
                    {name}: {count} wrong
                  </span>
                ))}
            </div>
            <ul className="mt-3 space-y-1 text-[12.5px] text-dim">
              {[...weakModules.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([name, count]) => (
                  <li key={name} className="flex items-center justify-between gap-3">
                    <span className="text-ink">{name}</span>
                    <span className="font-mono">{count} wrong</span>
                  </li>
                ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-[14.5px] font-semibold text-ink">Answers and explanations</h2>
        <div className="mt-3 space-y-3">
          {results.map((result, index) => {
            const { q: question, options, answer, why } = result.entry.question
            return (
              <article key={result.entry.key} className="rounded-xl border border-line bg-panel p-4">
                <div className="flex items-start gap-2">
                  {result.correct ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--green)]" aria-hidden="true" />
                  ) : (
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-[var(--red)]" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] text-dim">
                      Question {index + 1} · {result.entry.trackName}
                    </p>
                    <p
                      className="mt-1 text-[13.5px] leading-relaxed text-ink [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-canvas [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em]"
                      dangerouslySetInnerHTML={{ __html: question }}
                    />
                    <p className="mt-2 text-[12.5px] text-dim">
                      {result.chosen === null
                        ? 'Not answered. '
                        : result.correct
                          ? 'Your answer: '
                          : 'Your answer: '}
                      <span
                        className={cn(
                          'font-medium',
                          result.correct ? 'text-[var(--green)]' : 'text-[var(--red)]'
                        )}
                        dangerouslySetInnerHTML={{
                          __html:
                            result.chosen === null
                              ? '—'
                              : options[result.chosen] ?? String(result.chosen),
                        }}
                      />
                      {!result.correct && (
                        <>
                          {' · Correct: '}
                          <span
                            className="font-medium text-[var(--green)]"
                            dangerouslySetInnerHTML={{ __html: options[answer] }}
                          />
                        </>
                      )}
                    </p>
                    <p
                      className="mt-2 rounded-lg border-l-[3px] border-line bg-canvas px-3 py-2 text-[12.5px] leading-relaxed text-dim"
                      dangerouslySetInnerHTML={{ __html: why }}
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}

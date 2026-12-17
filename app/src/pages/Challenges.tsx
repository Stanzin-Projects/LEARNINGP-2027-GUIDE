import { CodeBlock } from '@/components/CodeBlock'
import { Prose } from '@/components/Prose'
import { CHALLENGES } from '@/lib/content'
import { cn } from '@/lib/utils'

export function Challenges() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-9 sm:px-6">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
        Challenges
      </h1>
      <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-dim">
        {CHALLENGES.length} problems in the order they appear in the course. Try for ten minutes
        before opening the hints, and only open the solution after you have something working.
      </p>

      <div className="mt-6 space-y-3">
        {CHALLENGES.map((challenge, index) => (
          <details key={challenge.title} className="group rounded-xl border border-line bg-panel">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3 px-4 py-3.5">
              <span className="font-mono text-[11px] text-dim">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex-1 text-[14px] font-semibold text-ink">
                {challenge.title}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em]',
                  challenge.difficulty === 'Easy' &&
                    'border-[var(--green)] bg-[var(--green-soft)] text-[var(--green)]',
                  challenge.difficulty === 'Medium' &&
                    'border-accent bg-[var(--accent-soft)] text-accent',
                  challenge.difficulty === 'Hard' &&
                    'border-[var(--warm)] bg-[var(--warm-soft)] text-warm'
                )}
              >
                {challenge.difficulty}
              </span>
            </summary>

            <div className="border-t border-line px-4 pb-4 pt-3">
              <Prose text={challenge.prompt} />

              <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">
                Hints
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[12.5px] leading-relaxed text-dim">
                {challenge.hints.map((hint) => (
                  <li key={hint}>{hint}</li>
                ))}
              </ul>

              <details className="mt-4 rounded-lg border border-line bg-canvas">
                <summary className="cursor-pointer px-3 py-2 text-[12.5px] font-medium text-dim hover:text-ink">
                  Solution (open after an attempt)
                </summary>
                <div className="px-3 pb-3">
                  <CodeBlock code={{ lang: 'javascript · solution', text: challenge.solution }} />
                  <p className="font-mono text-[12px] font-semibold text-ink">
                    {challenge.complexity}
                  </p>
                </div>
              </details>
            </div>
          </details>
        ))}
      </div>

      {CHALLENGES.length === 0 && (
        <p className="mt-8 text-[13px] text-dim">Challenges are on their way back into the build.</p>
      )}
    </div>
  )
}

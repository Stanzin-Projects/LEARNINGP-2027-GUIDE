import { useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'

import { recordAnswer, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'
import type { QuizQuestion } from '@/types/content'

/**
 * One quiz question. The answer is saved to the account, so it stays
 * after a reload. "Try again" lets the user answer it a second time.
 */
export function QuizQuestionCard({
  question,
  index,
  qkey,
  fresh = false,
}: {
  question: QuizQuestion
  index: number
  qkey: string
  /** start with a clean attempt even if an old answer is saved (used in Revision) */
  fresh?: boolean
}) {
  const progress = useProgress()
  const saved = progress.quiz[qkey]
  const [choice, setChoice] = useState<number | null>(null)
  const [retried, setRetried] = useState(fresh)

  const prior = saved && !retried ? saved.chosen : null
  const answered = choice !== null || prior !== null
  const selected = choice ?? prior
  const correct = selected === question.answer

  const pick = (optionIndex: number) => {
    if (answered) return
    setChoice(optionIndex)
    recordAnswer(qkey, optionIndex, optionIndex === question.answer)
  }

  const retry = () => {
    setChoice(null)
    setRetried(true)
  }

  return (
    <div className="mt-4 border-t border-line pt-4 first:mt-0 first:border-0 first:pt-0">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-dim">
          Question {index + 1}
        </p>
        {saved && (
          <span className="text-[10.5px] text-dim">
            {saved.attempts > 1 ? `${saved.attempts} attempts` : 'saved'}
          </span>
        )}
      </div>
      <p
        className="mt-1 text-[13.5px] leading-relaxed text-ink [&_code]:rounded [&_code]:border [&_code]:border-line [&_code]:bg-canvas [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em]"
        dangerouslySetInnerHTML={{ __html: question.q }}
      />

      <div className="mt-2.5 grid gap-1.5">
        {question.options.map((option, optionIndex) => {
          const isCorrect = optionIndex === question.answer
          const isChosen = optionIndex === selected

          return (
            <button
              key={optionIndex}
              type="button"
              disabled={answered}
              onClick={() => pick(optionIndex)}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[12.5px] transition',
                !answered && 'border-line text-ink hover:border-accent hover:bg-raise',
                answered && isCorrect && 'border-[var(--green)] bg-[var(--green-soft)] text-[var(--green)]',
                answered && isChosen && !isCorrect && 'border-[var(--red)] bg-[var(--red-soft)] text-[var(--red)]',
                answered && !isCorrect && !isChosen && 'border-line text-dim opacity-70'
              )}
            >
              <span className="mt-0.5 font-mono text-[10.5px]">
                {String.fromCharCode(65 + optionIndex)}
              </span>
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: option }} />
              {answered && isCorrect && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              {answered && isChosen && !isCorrect && (
                <X className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>

      {answered && (
        <>
          <p
            className={cn(
              'mt-2 rounded-lg border-l-[3px] px-3 py-2 text-[12.5px] leading-relaxed',
              correct
                ? 'border-[var(--green)] bg-[var(--green-soft)] text-ink'
                : 'border-[var(--red)] bg-[var(--red-soft)] text-ink'
            )}
          >
            <span className="font-semibold">{correct ? 'Correct. ' : 'Not quite. '}</span>
            <span dangerouslySetInnerHTML={{ __html: question.why }} />
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] text-dim transition hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Try again
          </button>
        </>
      )}
    </div>
  )
}

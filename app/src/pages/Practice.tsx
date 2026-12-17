import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Timer, XCircle } from 'lucide-react'

import { QuizQuestionCard } from '@/components/QuizQuestionCard'
import { COURSE, QUIZZES, TOTAL_QUESTIONS } from '@/lib/content'
import { quizKey, useProgress, wrongAnswerKeys } from '@/lib/progress'
import { cn } from '@/lib/utils'

export function Practice() {
  const progress = useProgress()
  const ordered = useMemo(
    () =>
      [...QUIZZES].sort((a, b) => {
        const ai = COURSE.modules.findIndex((module) => module.id === a.module)
        const bi = COURSE.modules.findIndex((module) => module.id === b.module)
        return ai - bi
      }),
    []
  )

  const [filter, setFilter] = useState<'all' | 'DSA' | 'JavaScript' | 'System Design' | 'Computer Networks'>('all')
  const [wrongOnly, setWrongOnly] = useState(false)

  const wrongKeys = wrongAnswerKeys(progress)
  const wrongCount = wrongKeys.length
  const wrongSet = new Set(wrongKeys)

  const visible = ordered
    .map((quiz) => ({
      quiz,
      questions: quiz.questions
        .map((question, index) => ({ question, index, key: quizKey(quiz.module, index) }))
        .filter((entry) => (wrongOnly ? wrongSet.has(entry.key) : true)),
    }))
    .filter((entry) => {
      if (filter !== 'all') {
        const module = COURSE.modules.find((item) => item.id === entry.quiz.module)
        if (module?.track !== filter) return false
      }
      return entry.questions.length > 0
    })

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-9 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
            Practice
          </h1>
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-dim">
            {TOTAL_QUESTIONS} questions with explanations. Your answers are saved to your account,
            and each answer counts toward your daily goal.
          </p>
        </div>
        <Link to="/interview" className="btn btn-primary text-[12.5px]">
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          Interview test
        </Link>
      </div>

      {wrongCount > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-3">
          <p className="flex items-center gap-2 text-[12.5px] text-ink">
            <XCircle className="h-4 w-4 text-[var(--red)]" aria-hidden="true" />
            You have <strong className="font-semibold">{wrongCount}</strong> wrong answer
            {wrongCount === 1 ? '' : 's'} to review.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWrongOnly((value) => !value)}
              aria-pressed={wrongOnly}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[12px] transition',
                wrongOnly
                  ? 'border-[var(--red)] bg-[var(--red-soft)] font-semibold text-[var(--red)]'
                  : 'border-line text-dim hover:text-ink'
              )}
            >
              {wrongOnly ? 'Showing wrong answers' : 'Show wrong answers only'}
            </button>
            <Link to="/revision" className="text-[12.5px] font-medium text-accent hover:underline">
              Review wrong answers →
            </Link>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {(['all', 'JavaScript', 'DSA', 'System Design', 'Computer Networks'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-[12.5px] transition',
              filter === item
                ? 'border-accent bg-[var(--accent-soft)] font-semibold text-accent'
                : 'border-line text-dim hover:text-ink'
            )}
          >
            {item === 'all' ? 'All subjects' : item}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {visible.map(({ quiz, questions }) => {
          const module = COURSE.modules.find((item) => item.id === quiz.module)
          return (
            <section key={quiz.module + quiz.title} className="rounded-xl border border-line bg-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[13.5px] font-semibold text-ink">
                  {module ? `${module.num} · ${module.title}` : quiz.title}
                </h2>
                <span className="text-[11px] text-dim">
                  {questions.length} question{questions.length === 1 ? '' : 's'}
                </span>
              </div>

              {questions.map((entry) => (
                <QuizQuestionCard
                  key={entry.key}
                  question={entry.question}
                  index={entry.index}
                  qkey={entry.key}
                />
              ))}
            </section>
          )
        })}
      </div>

      {visible.length === 0 && (
        <p className="mt-8 text-[13px] text-dim">
          {wrongOnly
            ? 'No wrong answers here. Answer some questions first, then come back.'
            : 'No quiz questions for this subject yet. The lessons still cover it.'}
        </p>
      )}
    </div>
  )
}

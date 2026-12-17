import { COURSE, QUIZZES, trackFor } from '@/lib/content'
import { quizKey } from '@/lib/progress'
import type { Module, Quiz, QuizQuestion } from '@/types/content'

export type QuestionEntry = {
  key: string
  moduleId: string
  module: Module | null
  trackId: string
  trackName: string
  quizTitle: string
  index: number
  question: QuizQuestion
}

function moduleFor(moduleId: string, quizTitle: string) {
  return (
    COURSE.modules.find((module) => module.id === moduleId) ??
    COURSE.modules.find((module) => module.title === quizTitle) ??
    null
  )
}

export const QUESTIONS: QuestionEntry[] = QUIZZES.flatMap((quiz: Quiz) => {
  const module = moduleFor(quiz.module, quiz.title)
  const track = module ? trackFor(module) : null
  return quiz.questions.map((question, index) => ({
    key: quizKey(quiz.module, index),
    moduleId: quiz.module,
    module,
    trackId: track?.id ?? '',
    trackName: track?.name ?? 'Other',
    quizTitle: quiz.title,
    index,
    question,
  }))
})

const BY_KEY = new Map(QUESTIONS.map((entry) => [entry.key, entry]))

export function questionByKey(key: string) {
  return BY_KEY.get(key) ?? null
}

export function questionsForModule(moduleId: string) {
  return QUESTIONS.filter((entry) => entry.moduleId === moduleId)
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

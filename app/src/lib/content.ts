import type { Challenge, Cheatsheet, Lesson, Module, Quiz } from '@/types/content'

import '@/data/content-js-core.js'
import '@/data/content-js-advanced.js'
import '@/data/content-beginner.js'
import '@/data/content-intermediate.js'
import '@/data/content-advanced.js'
import '@/data/content-networks.js'
import '@/data/content-system-design.js'
import '@/data/content-deep-dsa.js'
import '@/data/content-deep-js.js'
import '@/data/content-extras.js'
import '@/data/content-diagrams.js'

export type Track = {
  id: string
  name: string
  label: string
  tone: string
  color: string
  blurb: string
  topics: string[]
}

export const TRACKS: Track[] = [
  {
    id: 'javascript',
    name: 'JavaScript',
    label: 'JavaScript',
    tone: 'js',
    color: 'var(--warm)',
    blurb: 'The language itself: types, scope, objects, async and the browser.',
    topics: ['Types, scope and control flow', 'Objects, prototypes and built-ins', 'Async, the DOM and modules']
  },
  {
    id: 'dsa',
    name: 'DSA',
    label: 'Data Structures & Algorithms',
    tone: 'dsa',
    color: 'var(--accent)',
    blurb: 'Complexity, reasoning and the structures that show up in every interview.',
    topics: ['Complexity, proofs and array patterns', 'Trees, heaps and graphs', 'Recursion, DP and hard problems']
  },
  {
    id: 'system-design',
    name: 'System Design',
    label: 'System Design',
    tone: 'sd',
    color: 'var(--green)',
    blurb: 'How a request survives scale, failure and slow data stores.',
    topics: ['Request lifecycle and scaling', 'Caching, queues and storage', 'Designing whole systems']
  },
  {
    id: 'networks',
    name: 'Computer Networks',
    label: 'Computer Networks',
    tone: 'net',
    color: 'var(--tok-num)',
    blurb: 'What actually happens between a click and a response.',
    topics: ['Packets, IP and subnets', 'TCP, UDP and QUIC', 'DNS, HTTP, TLS and cloud']
  }
]

const RANK = ['JavaScript', 'DSA', 'System Design', 'Computer Networks']

export function trackFor(module: Module) {
  const name = module.track || 'DSA'
  return TRACKS.find((track) => track.name === name) ?? TRACKS[1]
}

const modules: Module[] = [...(window.COURSE?.modules ?? [])].sort((a, b) => {
  const ai = RANK.indexOf(trackFor(a).name)
  const bi = RANK.indexOf(trackFor(b).name)
  if (ai !== bi) return ai - bi
  return a.num.localeCompare(b.num)
})

export const COURSE = { modules }

export const LESSONS: { module: Module; lesson: Lesson; index: number }[] = modules.flatMap((module) =>
  module.lessons.map((lesson, index) => ({ module, lesson, index }))
)

export const TOTAL_LESSONS = LESSONS.length
export const TOTAL_MINUTES = LESSONS.reduce((sum, entry) => sum + (entry.lesson.minutes ?? 0), 0)

export const QUIZZES: Quiz[] = window.QUIZZES ?? []
export const CHEATSHEETS: Cheatsheet[] = window.CHEATSHEETS ?? []
export const CHALLENGES: Challenge[] = window.CHALLENGES ?? []

export const TOTAL_QUESTIONS = QUIZZES.reduce((sum, quiz) => sum + quiz.questions.length, 0)

export function modulesFor(trackName: string) {
  return modules.filter((module) => module.track === trackName)
}

export function lessonById(id: string) {
  return LESSONS.find((entry) => entry.lesson.id === id)
}

export function lessonsFor(trackId: string) {
  const track = TRACKS.find((item) => item.id === trackId)
  if (!track) return LESSONS
  return LESSONS.filter((entry) => trackFor(entry.module).id === track.id)
}

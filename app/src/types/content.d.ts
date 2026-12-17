export type Viz =
  | { type: 'cells'; items: { value: string | number; label?: string; state?: string }[]; caption?: string }
  | { type: 'bars'; items: { label: string; value: number; state?: string }[]; caption?: string }
  | { type: 'stack'; items: { value: string | number; state?: string }[]; caption?: string }
  | { type: 'grid'; rows: (string | number | { value: string | number; state?: string })[][]; caption?: string }
  | {
      type: 'graph'
      width?: number
      height?: number
      nodes: { id: string; label: string; x: number; y: number; state?: string }[]
      edges: [string, string][]
      caption?: string
    }
  | { type: 'table'; head: string[]; rows: (string | number)[][]; caption?: string }
  | { type: 'flow'; nodes: { id: string; label: string; kind?: string }[]; caption?: string }

export type Callout = { kind?: string; label?: string; text: string }

export type Step = {
  kind?: string
  title: string
  body: string
  code?: { lang?: string; text: string } | string
  viz?: Viz
  callout?: Callout
  reflection?: string
}

export type Lesson = {
  id: string
  title: string
  summary: string
  minutes?: number
  ref?: { title?: string; complexity: [string, string][]; note?: string }
  steps: Step[]
}

export type Module = {
  id: string
  num: string
  track: string
  title: string
  tier: 'Beginner' | 'Intermediate' | 'Advanced' | string
  blurb: string
  lessons: Lesson[]
}

export type QuizQuestion = { q: string; options: string[]; answer: number; why: string }
export type Quiz = { module: string; title: string; questions: QuizQuestion[] }
export type Cheatsheet = { title: string; blurb: string; head: string[]; rows: (string | number)[][] }
export type Challenge = {
  title: string
  difficulty: string
  prompt: string
  hints: string[]
  solution: string
  complexity: string
}

declare global {
  interface Window {
    COURSE?: { modules: Module[] }
    QUIZZES?: Quiz[]
    CHEATSHEETS?: Cheatsheet[]
    CHALLENGES?: Challenge[]
  }
}

export {}

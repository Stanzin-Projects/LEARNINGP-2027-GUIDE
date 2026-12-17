import { useSyncExternalStore } from 'react'

export type QuizRecord = {
  chosen: number
  correct: boolean
  attempts: number
  at: number
}

export type ReviewRecord = {
  /** number of correct reviews since the last wrong answer */
  box: number
  /** next review day, YYYY-MM-DD */
  due: string
  at: number
}

export type Progress = {
  done: Record<string, number>
  last: string | null
  /** study items (lessons + quiz answers) completed per local day, keyed by YYYY-MM-DD */
  days: Record<string, number>
  /** last answer for each quiz question, keyed by quizKey() */
  quiz: Record<string, QuizRecord>
  /** questions being revised with spaced repetition, keyed by quizKey() */
  review: Record<string, ReviewRecord>
  /** bookmarked lesson ids */
  bookmarks: Record<string, number>
  /** short notes per lesson id */
  notes: Record<string, string>
  /** daily goal: study items per day */
  goal: number
}

export const DEFAULT_GOAL = 5
export const REVIEW_INTERVALS = [1, 3, 7]

const GUEST_KEY = 'stanzin:progress:v1'

function keyFor(userId: string | null) {
  return userId ? `stanzin:progress:v2:${userId}` : GUEST_KEY
}

export function quizKey(moduleId: string, questionIndex: number) {
  return `${moduleId}#${questionIndex}`
}

function emptyProgress(): Progress {
  return {
    done: {},
    last: null,
    days: {},
    quiz: {},
    review: {},
    bookmarks: {},
    notes: {},
    goal: DEFAULT_GOAL,
  }
}

function isRecord(value: unknown): value is Record<string, never> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function normalize(raw: unknown): Progress {
  const base = emptyProgress()
  if (!isRecord(raw)) return base
  const parsed = raw as Partial<Progress>
  const goal = Number(parsed.goal)
  return {
    done: isRecord(parsed.done) ? (parsed.done as Record<string, number>) : base.done,
    last: typeof parsed.last === 'string' ? parsed.last : null,
    days: isRecord(parsed.days) ? (parsed.days as Record<string, number>) : base.days,
    quiz: isRecord(parsed.quiz) ? (parsed.quiz as Record<string, QuizRecord>) : base.quiz,
    review: isRecord(parsed.review) ? (parsed.review as Record<string, ReviewRecord>) : base.review,
    bookmarks: isRecord(parsed.bookmarks)
      ? (parsed.bookmarks as Record<string, number>)
      : base.bookmarks,
    notes: isRecord(parsed.notes) ? (parsed.notes as Record<string, string>) : base.notes,
    goal: Number.isFinite(goal) && goal >= 1 ? Math.min(50, Math.round(goal)) : DEFAULT_GOAL,
  }
}

function load(userId: string | null): Progress {
  try {
    const raw = localStorage.getItem(keyFor(userId))
    if (!raw) return emptyProgress()
    return normalize(JSON.parse(raw))
  } catch {
    return emptyProgress()
  }
}

let userId: string | null = null
let state: Progress = load(null)
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function snapshot() {
  return state
}

/** Switch progress to the signed-in user. Pass null for the guest record. */
export function setProgressUser(next: string | null) {
  if (next === userId) return
  userId = next
  state = load(userId)
  listeners.forEach((listener) => listener())
}

function commit(next: Progress) {
  state = next
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(state))
  } catch {
    /* storage can be full or blocked; progress is still held in memory */
  }
  listeners.forEach((listener) => listener())
}

export function useProgress() {
  return useSyncExternalStore(subscribe, snapshot, snapshot)
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function dayKeyAfter(date: Date, days: number) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
  return todayKey(next)
}

function addActivity(days: Record<string, number>) {
  const key = todayKey()
  return { ...days, [key]: (days[key] ?? 0) + 1 }
}

export function markDone(id: string) {
  const already = Boolean(state.done[id])
  const done = { ...state.done, [id]: Date.now() }
  const days = already ? state.days : addActivity(state.days)
  commit({ ...state, done, last: id, days })
}

export function markVisited(id: string) {
  commit({ ...state, last: id })
}

export function resetProgress() {
  commit({
    ...emptyProgress(),
    bookmarks: state.bookmarks,
    notes: state.notes,
    goal: state.goal,
  })
}

export function isDone(progress: Progress, id: string) {
  return Boolean(progress.done[id])
}

/** Save one quiz answer. Wrong answers enter the review queue; right reviews move it forward. */
export function recordAnswer(key: string, chosen: number, correct: boolean) {
  const previous = state.quiz[key]
  const quiz: Record<string, QuizRecord> = {
    ...state.quiz,
    [key]: {
      chosen,
      correct,
      attempts: (previous?.attempts ?? 0) + 1,
      at: Date.now(),
    },
  }

  const review = { ...state.review }
  const existing = review[key]
  if (!correct) {
    review[key] = { box: 0, due: todayKey(), at: Date.now() }
  } else if (existing) {
    const interval = REVIEW_INTERVALS[existing.box] ?? 1
    const nextBox = existing.box + 1
    if (nextBox >= REVIEW_INTERVALS.length) delete review[key]
    else {
      review[key] = {
        box: nextBox,
        due: dayKeyAfter(new Date(), interval),
        at: Date.now(),
      }
    }
  }

  commit({ ...state, quiz, review, days: addActivity(state.days) })
}

/** Keys of review questions that are due today or earlier. */
export function dueReviewKeys(progress: Progress) {
  const today = todayKey()
  return Object.entries(progress.review)
    .filter(([, record]) => record.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([key]) => key)
}

export function wrongAnswerKeys(progress: Progress) {
  return Object.entries(progress.quiz)
    .filter(([, record]) => !record.correct)
    .map(([key]) => key)
}

export function toggleBookmark(id: string) {
  const bookmarks = { ...state.bookmarks }
  if (bookmarks[id]) delete bookmarks[id]
  else bookmarks[id] = Date.now()
  commit({ ...state, bookmarks })
}

export function setNote(id: string, text: string) {
  const notes = { ...state.notes }
  if (text.trim()) notes[id] = text
  else delete notes[id]
  commit({ ...state, notes })
}

export function setDailyGoal(goal: number) {
  const next = Math.min(50, Math.max(1, Math.round(goal)))
  commit({ ...state, goal: next })
}

export function exportProgress() {
  return {
    app: 'stanzin-cs-lab',
    version: 2,
    exportedAt: new Date().toISOString(),
    progress: state,
  }
}

export function importProgress(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('This file is not a progress backup.')
  const data = raw as { app?: string; progress?: unknown }
  if (data.app !== 'stanzin-cs-lab' || !data.progress || typeof data.progress !== 'object') {
    throw new Error('This file is not a progress backup.')
  }
  commit(normalize(data.progress))
}

export function recentDays(progress: Progress, count = 14) {
  const now = new Date()
  const out: { key: string; label: string; count: number; isToday: boolean }[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset)
    const key = todayKey(date)
    out.push({
      key,
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      count: progress.days[key] ?? 0,
      isToday: offset === 0,
    })
  }
  return out
}

export function studyStreak(progress: Progress) {
  const now = new Date()
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!progress.days[todayKey(cursor)]) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (progress.days[todayKey(cursor)]) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

/**
 * Copy guest progress into a new account and clear the guest record.
 * Lessons done in both records keep the earliest completion time.
 */
export function claimGuestProgress(accountId: string) {
  const guest = load(null)
  const hasGuest =
    Object.keys(guest.done).length > 0 ||
    Object.keys(guest.days).length > 0 ||
    Object.keys(guest.quiz).length > 0 ||
    Object.keys(guest.bookmarks).length > 0 ||
    Object.keys(guest.notes).length > 0
  if (!hasGuest) return
  const account = load(accountId)
  const done: Record<string, number> = { ...guest.done, ...account.done }
  for (const [id, when] of Object.entries(guest.done)) {
    if (account.done[id] && when < account.done[id]) done[id] = when
  }
  const days: Record<string, number> = { ...account.days }
  for (const [day, count] of Object.entries(guest.days)) {
    days[day] = (days[day] ?? 0) + count
  }
  const merged: Progress = {
    done,
    last: guest.last ?? account.last,
    days,
    quiz: { ...guest.quiz, ...account.quiz },
    review: { ...guest.review, ...account.review },
    bookmarks: { ...guest.bookmarks, ...account.bookmarks },
    notes: { ...guest.notes, ...account.notes },
    goal: account.goal,
  }
  try {
    localStorage.setItem(keyFor(accountId), JSON.stringify(merged))
    localStorage.removeItem(GUEST_KEY)
  } catch {
    /* storage blocked: nothing can be copied */
  }
  if (userId === null || userId === accountId) {
    state = userId === accountId ? merged : load(null)
    listeners.forEach((listener) => listener())
  }
}

import { useSyncExternalStore } from 'react'

import { claimGuestProgress } from '@/lib/progress'

export type User = {
  id: string
  name: string
  email: string
  salt: string
  hash: string
  createdAt: number
}

const USERS_KEY = 'stanzin:users:v1'
const SESSION_KEY = 'stanzin:session:v1'

function readUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as User[]) : []
  } catch {
    return []
  }
}

function writeUsers(users: User[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    /* storage blocked: the account lives for this tab only */
  }
}

function readSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeSession(id: string | null) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id)
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    /* storage blocked */
  }
}

function randomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes)
  try {
    crypto.getRandomValues(buffer)
  } catch {
    for (let i = 0; i < buffer.length; i += 1) buffer[i] = Math.floor(Math.random() * 256)
  }
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`)
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data)
    return toHex(digest)
  }
  // Fallback for pages without Web Crypto (insecure origins only).
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < data.length; i += 1) {
    h1 = Math.imul(h1 ^ data[i], 2654435761)
    h2 = Math.imul(h2 ^ data[i], 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
}

let users: User[] = readUsers()
let current: User | null = (() => {
  const id = readSession()
  if (!id) return null
  return users.find((user) => user.id === id) ?? null
})()

const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function snapshot() {
  return current
}

export function useAuth() {
  return useSyncExternalStore(subscribe, snapshot, snapshot)
}

function setSession(user: User) {
  current = user
  writeSession(user.id)
  emit()
}

export async function signUp(input: { name: string; email: string; password: string }): Promise<User> {
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()

  if (name.length < 2) throw new Error('Enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.')
  if (input.password.length < 6) throw new Error('Use a password with at least 6 characters.')

  users = readUsers()
  if (users.some((user) => user.email === email)) {
    throw new Error('This email already has an account. Log in instead.')
  }

  const salt = randomHex(16)
  const hash = await hashPassword(input.password, salt)
  const user: User = {
    id: `u_${Date.now().toString(36)}_${randomHex(4)}`,
    name,
    email,
    salt,
    hash,
    createdAt: Date.now(),
  }

  users = [...users, user]
  writeUsers(users)
  claimGuestProgress(user.id)
  setSession(user)
  return user
}

export async function signIn(input: { email: string; password: string }): Promise<User> {
  const email = input.email.trim().toLowerCase()
  if (!email || !input.password) throw new Error('Enter your email and password.')

  users = readUsers()
  const user = users.find((entry) => entry.email === email)
  if (!user) throw new Error('No account found for this email. Sign up first.')

  const hash = await hashPassword(input.password, user.salt)
  if (hash !== user.hash) throw new Error('Wrong email or password.')

  setSession(user)
  return user
}

export function signOut() {
  current = null
  writeSession(null)
  emit()
}

/** Ask the app to show the welcome screen with the login card again. */
export function openLoginScreen() {
  window.dispatchEvent(new Event('stanzin:open-login'))
}

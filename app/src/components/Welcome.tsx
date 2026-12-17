import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Lock, LogOut, Mail, User as UserIcon, Waves } from 'lucide-react'

import LazyFloatPool from '@/components/ui/lazy-float-pool'
import { openLoginScreen, signIn, signOut, signUp, type User } from '@/lib/auth'
import { TOTAL_LESSONS } from '@/lib/content'
import { cn } from '@/lib/utils'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
}

const rise = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
}

const letters = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.4 } },
}

const letter = {
  hidden: { opacity: 0, y: 28, rotate: 4 },
  show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
}

const glass =
  'w-full max-w-md rounded-[26px] border border-white/20 bg-white/10 p-6 text-left shadow-[0_30px_90px_-35px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl backdrop-saturate-150'

const field =
  'h-11 w-full rounded-xl border border-white/15 bg-white/[0.07] pl-10 pr-3.5 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-white/55 focus:bg-white/[0.13]'

function AuthCard({ user, onEnter }: { user: User | null; onEnter: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) {
    return (
      <motion.div variants={rise} className={glass}>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.28em] text-white/60">
          Signed in as
        </p>
        <p className="mt-2 text-xl font-semibold text-white">{user.name}</p>
        <p className="text-[12px] text-white/55">{user.email}</p>
        <button
          type="button"
          onClick={onEnter}
          className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0b3d46] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)] transition hover:bg-[#e8fbfc]"
        >
          Continue to the lab
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            signOut()
            openLoginScreen()
          }}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-[11.5px] text-white/50 transition hover:text-white/85"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Use another account
        </button>
      </motion.div>
    )
  }

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next)
    setError(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      if (mode === 'signup') await signUp({ name, email, password })
      else await signIn({ email, password })
      onEnter()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <motion.div variants={rise} className={glass}>
      <div
        role="tablist"
        aria-label="Account"
        className="grid grid-cols-2 gap-1 rounded-full border border-white/15 bg-black/20 p-1"
      >
        {(
          [
            ['login', 'Log in'],
            ['signup', 'Sign up'],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => switchMode(value)}
            className={cn(
              'rounded-full px-3 py-2 text-[13px] font-medium transition',
              mode === value
                ? 'bg-white text-[#0b3d46] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.8)]'
                : 'text-white/70 hover:text-white'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 flex flex-col gap-3" noValidate>
        {mode === 'signup' && (
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
              Name
            </span>
            <div className="relative">
              <UserIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
                aria-hidden="true"
              />
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Stanzin Paldan"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={field}
              />
            </div>
          </label>
        )}

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
            Email
          </span>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
              aria-hidden="true"
            />
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={field}
            />
          </div>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
            Password
          </span>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
              aria-hidden="true"
            />
            <input
              type="password"
              name="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={field}
            />
          </div>
        </label>

        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              key={error}
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-lg border border-red-300/40 bg-red-500/15 px-3 py-2 text-[12px] text-red-100"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={busy}
          className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0b3d46] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.7)] transition hover:bg-[#e8fbfc] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create my account' : 'Log in'}
          {!busy && (
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
          )}
        </button>
      </form>

      <p className="mt-4 text-center text-[11.5px] leading-relaxed text-white/55">
        {mode === 'signup'
          ? 'Your guest progress moves into this account and is tracked day by day.'
          : 'Log in to continue your daily progress.'}{' '}
        <button
          type="button"
          onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
          className="font-medium text-white/85 underline decoration-white/30 underline-offset-2 transition hover:text-white"
        >
          {mode === 'signup' ? 'I already have an account' : 'New here? Sign up'}
        </button>
      </p>
    </motion.div>
  )
}

export function Welcome({ user, onEnter }: { user: User | null; onEnter: () => void }) {
  const [leaving, setLeaving] = useState(false)

  const enter = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onEnter, 560)
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#0b3d46]"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 1.04 : 1 }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
    >
      <div className="pointer-events-none fixed inset-0">
        <LazyFloatPool height="100%" touch="draw" resolution={512} />
      </div>

      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(120%_90%_at_50%_20%,rgba(4,18,22,0.15)_0%,rgba(3,14,18,0.72)_58%,rgba(2,10,13,0.93)_100%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(180deg,rgba(3,12,15,0.55)_0%,transparent_30%,transparent_62%,rgba(2,9,12,0.9)_100%)]" />

      <div className="relative flex min-h-full w-full flex-col items-center justify-center px-5 py-5 text-center text-white">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-4xl flex-col items-center"
        >
          <motion.div
            variants={rise}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.32em] text-white/85 backdrop-blur-md"
          >
            <Waves className="h-3.5 w-3.5" aria-hidden="true" />
            welcome
          </motion.div>

          <motion.h1
            variants={letters}
            aria-label="STANZIN"
            className="flex items-center justify-center gap-[0.02em] text-[clamp(2.8rem,9vw,6.5rem)] font-extrabold leading-[0.9] tracking-[-0.03em] text-white drop-shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
          >
            {'STANZIN'.split('').map((character, index) => (
              <motion.span
                key={index}
                variants={letter}
                className="inline-block bg-[linear-gradient(180deg,#ffffff_10%,#c8f3f4_55%,#7fd8dd_100%)] bg-clip-text text-transparent"
              >
                {character}
              </motion.span>
            ))}
          </motion.h1>

          <motion.div
            variants={rise}
            className="mt-4 flex w-full max-w-xl flex-col items-center gap-2.5"
          >
            <div className="h-px w-full bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            <p className="font-mono text-[clamp(0.68rem,1.6vw,0.9rem)] uppercase tracking-[0.42em] text-white/85">
              software engineer
            </p>
            <p className="text-[clamp(1.4rem,4.2vw,2.2rem)] font-semibold leading-none tracking-[0.22em] text-white/95">
              2027
            </p>
          </motion.div>

          <div className="mt-5 flex w-full flex-col items-center">
            <AuthCard user={user} onEnter={enter} />
          </div>

          <motion.div variants={rise} className="mt-2 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={enter}
              className="text-[11px] uppercase tracking-[0.24em] text-white/45 transition hover:text-white/85"
            >
              continue as guest
            </button>
            <p className="max-w-md text-[12px] leading-relaxed text-white/50">
              Four subjects, {TOTAL_LESSONS} lessons, and a pool full of animals. Sign in so your
              progress follows you every day.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}

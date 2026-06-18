'use client'

import { useState } from 'react'
import { Button, Input, Label, Panel } from '@/components/ui'
import { useAuth } from '@/context/auth-context'

export function AuthScreen() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      if (mode === 'sign-in') {
        await signIn(email, password)
      } else {
        await signUp({ email, password, full_name: fullName })
        setMode('sign-in')
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Something went wrong')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-0 grid-pattern opacity-40" />
      <div className="absolute left-10 top-10 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="absolute right-10 top-24 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div className="inline-flex rounded-full border border-border bg-panel/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-muted-fg">
            AI Communication Assistant
          </div>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-fg sm:text-6xl">
            Correct grammar, rewrite tone, and draft polished emails in one workspace.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-muted-fg sm:text-lg">
            Build cleaner messages faster with side-by-side review, reusable contact preferences, and searchable history.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Grammar fixes', 'Preserve meaning while improving clarity.'],
              ['Tone control', 'Formal, friendly, concise, and more.'],
              ['Email drafting', 'Create complete messages with a subject line.']
            ].map(([title, body]) => (
              <Panel key={title} className="space-y-2 bg-panel/70">
                <h2 className="text-sm font-semibold text-fg">{title}</h2>
                <p className="text-sm leading-6 text-muted-fg">{body}</p>
              </Panel>
            ))}
          </div>
        </section>

        <Panel className="glass border-white/60 shadow-2xl dark:border-white/10">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">{mode === 'sign-in' ? 'Sign in' : 'Create account'}</h2>
              <p className="text-sm text-muted-fg">Local authentication with email and password.</p>
            </div>
            <Button variant="ghost" type="button" onClick={() => setMode((current) => (current === 'sign-in' ? 'sign-up' : 'sign-in'))}>
              {mode === 'sign-in' ? 'Register' : 'Back to sign in'}
            </Button>
          </div>

          <form className="space-y-4" onSubmit={submit}>
            {mode === 'sign-up' ? (
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Jordan Lee" />
              </div>
            ) : null}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimum 8 characters" />
            </div>
            {error ? <p className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? 'Working...' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  )
}

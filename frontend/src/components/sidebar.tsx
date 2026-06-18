'use client'

import type { AppSection } from '@/lib/types'
import { Button, Pill } from '@/components/ui'

const navigation: Array<{ id: AppSection; label: string; description: string }> = [
  { id: 'grammar', label: 'Grammar Checker', description: 'Polish copied text' },
  { id: 'rewrite', label: 'Rewrite Assistant', description: 'Tune the message tone' },
  { id: 'email', label: 'Email Writer', description: 'Draft professional emails' },
  { id: 'contacts', label: 'Contacts', description: 'Save preferences' },
  { id: 'history', label: 'History', description: 'Search past outputs' },
  { id: 'settings', label: 'Settings', description: 'API and theme controls' }
]

export function Sidebar({ active, onChange, onSignOut, onToggleTheme, themeLabel }: {
  active: AppSection
  onChange: (section: AppSection) => void
  onSignOut: () => void
  onToggleTheme: () => void
  themeLabel: string
}) {
  return (
    <aside className="flex h-full flex-col gap-6 rounded-[32px] border border-border bg-panel/90 p-4 shadow-glow">
      <div className="rounded-[28px] bg-[linear-gradient(135deg,rgba(56,189,248,0.18),rgba(16,185,129,0.16),rgba(59,130,246,0.12))] p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-fg">Workspace</p>
            <h1 className="mt-2 text-xl font-semibold text-fg">AI Assistant</h1>
          </div>
          <Pill>{themeLabel}</Pill>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-fg">A focused writing suite for corrections, rewrites, and high-quality email drafts.</p>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {navigation.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`rounded-3xl border px-4 py-3 text-left transition ${
              active === item.id
                ? 'border-[color:color-mix(in_srgb,hsl(var(--ring))_45%,transparent)] bg-[color:color-mix(in_srgb,hsl(var(--accent))_14%,transparent)]'
                : 'border-transparent hover:border-border hover:bg-muted/70'
            }`}
          >
            <div className="text-sm font-semibold text-fg">{item.label}</div>
            <div className="text-xs text-muted-fg">{item.description}</div>
          </button>
        ))}
      </nav>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        <Button variant="secondary" onClick={onToggleTheme}>Toggle theme</Button>
        <Button variant="ghost" onClick={onSignOut}>Sign out</Button>
      </div>
    </aside>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Button, Input, Label, Panel, Pill, Select, Textarea } from '@/components/ui'
import { useAuth } from '@/context/auth-context'
import { useTheme } from '@/context/theme-context'
import { useToast } from '@/context/toast-context'
import {
  createContact,
  correctGrammar,
  draftEmail,
  listContacts,
  listHistory,
  removeContact,
  rewriteText,
  updateContact
} from '@/lib/api'
import type { AppSection, Contact, EmailResult, HistoryEntry, ToneChoice } from '@/lib/types'

interface HistoryPreset {
  id: string
  section: AppSection
  grammarText?: string
  rewriteText?: string
  email?: {
    recipientName: string
    context: string
    purpose: string
    tone: ToneChoice
  }
}

const toneOptions: Array<{ value: ToneChoice; label: string }> = [
  { value: 'formal', label: 'Formal' },
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'concise', label: 'Concise' }
]

function extractTextPayload(entry: HistoryEntry) {
  return entry.output_text.replace(/^Subject:\s*/i, '').trim()
}

function inferTone(requestType: string): ToneChoice {
  const tone = requestType.split(':')[1]
  if (tone === 'formal' || tone === 'professional' || tone === 'casual' || tone === 'friendly' || tone === 'concise') {
    return tone
  }
  return 'professional'
}

function reuseFromHistory(entry: HistoryEntry): HistoryPreset {
  if (entry.request_type === 'grammar') {
    return { id: entry.id, section: 'grammar', grammarText: entry.input_text }
  }
  if (entry.request_type.startsWith('rewrite:')) {
    return { id: entry.id, section: 'rewrite', rewriteText: entry.input_text }
  }
  return {
    id: entry.id,
    section: 'email',
    email: {
      recipientName: 'Recipient',
      context: entry.input_text,
      purpose: extractTextPayload(entry),
      tone: inferTone(entry.request_type)
    }
  }
}

function copyToClipboard(text: string, pushToast: ReturnType<typeof useToast>['pushToast']) {
  void navigator.clipboard.writeText(text)
  pushToast({ title: 'Copied to clipboard', tone: 'success' })
}

export function Dashboard() {
  const { user, token, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { pushToast } = useToast()
  const [active, setActive] = useState<AppSection>('grammar')
  const [preset, setPreset] = useState<HistoryPreset | null>(null)

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1600px] gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Sidebar
          active={active}
          onChange={setActive}
          onSignOut={signOut}
          onToggleTheme={toggleTheme}
          themeLabel={theme === 'dark' ? 'Dark mode' : 'Light mode'}
        />

        <main className="space-y-4">
          <Panel className="flex flex-col gap-4 bg-panel/80 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-muted-fg">Signed in as {user?.email}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">Welcome back, {user?.full_name ?? 'there'}.</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill>API connected</Pill>
              <Pill>{token ? 'Authenticated' : 'Guest'}</Pill>
            </div>
          </Panel>

          {active === 'grammar' ? (
            <GrammarPanel preset={preset?.section === 'grammar' ? preset : null} pushToast={pushToast} token={token ?? ''} />
          ) : null}
          {active === 'rewrite' ? (
            <RewritePanel preset={preset?.section === 'rewrite' ? preset : null} pushToast={pushToast} token={token ?? ''} />
          ) : null}
          {active === 'email' ? (
            <EmailPanel preset={preset?.section === 'email' ? preset : null} pushToast={pushToast} token={token ?? ''} />
          ) : null}
          {active === 'contacts' ? (
            <ContactsPanel pushToast={pushToast} token={token ?? ''} />
          ) : null}
          {active === 'history' ? (
            <HistoryPanel
              token={token ?? ''}
              pushToast={pushToast}
              onReuse={(entry) => {
                setPreset(reuseFromHistory(entry))
                setActive(reuseFromHistory(entry).section)
              }}
            />
          ) : null}
          {active === 'settings' ? <SettingsPanel theme={theme} onToggleTheme={toggleTheme} /> : null}
        </main>
      </div>
    </div>
  )
}

function GrammarPanel({ preset, token, pushToast }: { preset: HistoryPreset | null; token: string; pushToast: ReturnType<typeof useToast>['pushToast'] }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (preset?.grammarText) {
      setInput(preset.grammarText)
    }
  }, [preset?.id])

  const submit = async () => {
    setLoading(true)
    try {
      const result = await correctGrammar(input, token)
      setOutput(result.text)
      pushToast({ title: 'Grammar corrected', tone: 'success' })
    } catch (error) {
      pushToast({ title: 'Could not correct text', description: error instanceof Error ? error.message : undefined, tone: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Panel className="space-y-5">
      <SectionHeader title="Grammar Checker" description="Compare the original and corrected text side by side." />
      <div className="grid gap-4 xl:grid-cols-2">
        <FieldCard title="Original text">
          <Textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste the message you want to fix..." />
        </FieldCard>
        <FieldCard title="Corrected text" actions={<CopyAction text={output} />}>
          <Textarea value={output} readOnly placeholder="The corrected version will appear here." />
        </FieldCard>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={submit} disabled={loading || !input.trim()}>{loading ? 'Checking...' : 'Correct grammar'}</Button>
        <Button variant="secondary" onClick={() => setOutput('')}>Clear output</Button>
      </div>
    </Panel>
  )
}

function RewritePanel({ preset, token, pushToast }: { preset: HistoryPreset | null; token: string; pushToast: ReturnType<typeof useToast>['pushToast'] }) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [tone, setTone] = useState<ToneChoice>('professional')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (preset?.rewriteText) {
      setInput(preset.rewriteText)
    }
  }, [preset?.id])

  const submit = async () => {
    setLoading(true)
    try {
      const result = await rewriteText(input, tone, token)
      setOutput(result.text)
      pushToast({ title: 'Message rewritten', tone: 'success' })
    } catch (error) {
      pushToast({ title: 'Could not rewrite message', description: error instanceof Error ? error.message : undefined, tone: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Panel className="space-y-5">
      <SectionHeader title="Rewrite Assistant" description="Choose a tone and rewrite the message without changing its meaning." />
      <div className="flex flex-wrap gap-2">
        {toneOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setTone(option.value)}
            className={`rounded-full border px-4 py-2 text-sm transition ${tone === option.value ? 'border-accent bg-accent text-accentFg' : 'border-border bg-muted text-fg'}`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <FieldCard title="Original text">
          <Textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste the text you want to rewrite..." />
        </FieldCard>
        <FieldCard title="Rewritten text" actions={<CopyAction text={output} />}>
          <Textarea value={output} readOnly placeholder="The rewritten version will appear here." />
        </FieldCard>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={submit} disabled={loading || !input.trim()}>{loading ? 'Rewriting...' : `Rewrite as ${tone}`}</Button>
        <Button variant="secondary" onClick={() => setOutput('')}>Clear output</Button>
      </div>
    </Panel>
  )
}

function EmailPanel({ preset, token, pushToast }: { preset: HistoryPreset | null; token: string; pushToast: ReturnType<typeof useToast>['pushToast'] }) {
  const [recipientName, setRecipientName] = useState('')
  const [context, setContext] = useState('')
  const [purpose, setPurpose] = useState('')
  const [tone, setTone] = useState<ToneChoice>('professional')
  const [result, setResult] = useState<EmailResult | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (preset?.email) {
      setRecipientName(preset.email.recipientName)
      setContext(preset.email.context)
      setPurpose(preset.email.purpose)
      setTone(preset.email.tone)
    }
  }, [preset?.id])

  const submit = async () => {
    setLoading(true)
    try {
      const draft = await draftEmail({ recipient_name: recipientName, context, purpose, tone }, token)
      setResult(draft)
      pushToast({ title: 'Email drafted', tone: 'success' })
    } catch (error) {
      pushToast({ title: 'Could not draft email', description: error instanceof Error ? error.message : undefined, tone: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const copySubjectAndBody = () => {
    if (!result) return
    copyToClipboard(`Subject: ${result.subject}\n\n${result.body}`, pushToast)
  }

  return (
    <Panel className="space-y-5">
      <SectionHeader title="Email Writer" description="Generate a subject line and a full professional email." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <Label>Recipient name</Label>
            <Input value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Avery Chen" />
          </div>
          <div>
            <Label>Context</Label>
            <Textarea value={context} onChange={(event) => setContext(event.target.value)} placeholder="Why are you writing this email?" />
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <Label>Purpose</Label>
            <Textarea value={purpose} onChange={(event) => setPurpose(event.target.value)} placeholder="What should this email achieve?" />
          </div>
          <div>
            <Label>Tone</Label>
            <Select value={tone} onChange={(event) => setTone(event.target.value as ToneChoice)}>
              {toneOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.1fr]">
        <FieldCard title="Subject" actions={result ? <CopyAction text={result.subject} /> : undefined}>
          <div className="rounded-2xl border border-border bg-muted px-4 py-4 text-sm text-fg">{result?.subject || 'The subject line will appear here.'}</div>
        </FieldCard>
        <FieldCard title="Email body" actions={result ? <CopyAction text={result.body} /> : undefined}>
          <div className="min-h-[220px] whitespace-pre-wrap rounded-2xl border border-border bg-muted px-4 py-4 text-sm leading-7 text-fg">
            {result?.body || 'The email body will appear here.'}
          </div>
        </FieldCard>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={submit} disabled={loading || !recipientName.trim() || !context.trim() || !purpose.trim()}>
          {loading ? 'Drafting...' : 'Generate email'}
        </Button>
        <Button variant="secondary" onClick={copySubjectAndBody} disabled={!result}>Copy subject and body</Button>
      </div>
    </Panel>
  )
}

function ContactsPanel({ token, pushToast }: { token: string; pushToast: ReturnType<typeof useToast>['pushToast'] }) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [tone, setTone] = useState<ToneChoice>('professional')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const loadContacts = async () => {
    const items = await listContacts(token)
    setContacts(items)
  }

  useEffect(() => {
    void loadContacts().catch(() => null)
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setTone('professional')
    setNotes('')
  }

  const submit = async () => {
    setLoading(true)
    try {
      if (editingId) {
        await updateContact(editingId, { name, preferred_tone: tone, notes }, token)
        pushToast({ title: 'Contact updated', tone: 'success' })
      } else {
        await createContact({ name, preferred_tone: tone, notes }, token)
        pushToast({ title: 'Contact saved', tone: 'success' })
      }
      await loadContacts()
      resetForm()
    } catch (error) {
      pushToast({ title: 'Could not save contact', description: error instanceof Error ? error.message : undefined, tone: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const beginEdit = (contact: Contact) => {
    setEditingId(contact.id)
    setName(contact.name)
    setTone(contact.preferred_tone)
    setNotes(contact.notes ?? '')
  }

  const deleteContact = async (contactId: string) => {
    await removeContact(contactId, token)
    await loadContacts()
    pushToast({ title: 'Contact removed', tone: 'neutral' })
  }

  return (
    <Panel className="space-y-5">
      <SectionHeader title="Contacts" description="Save recipient preferences that can influence email output." />
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4 rounded-[24px] border border-border bg-muted/40 p-4">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Avery Chen" />
          </div>
          <div>
            <Label>Preferred tone</Label>
            <Select value={tone} onChange={(event) => setTone(event.target.value as ToneChoice)}>
              {toneOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Short notes about this contact..." />
          </div>
          <div className="flex gap-3">
            <Button onClick={submit} disabled={loading || !name.trim()}>{editingId ? 'Update contact' : 'Save contact'}</Button>
            {editingId ? <Button variant="secondary" onClick={resetForm}>Cancel</Button> : null}
          </div>
        </div>

        <div className="space-y-3">
          {contacts.length === 0 ? <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-fg">No contacts saved yet.</p> : null}
          {contacts.map((contact) => (
            <div key={contact.id} className="rounded-[24px] border border-border bg-panel p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-base font-semibold">{contact.name}</h3>
                  <p className="text-sm text-muted-fg">Preferred tone: {contact.preferred_tone}</p>
                  {contact.notes ? <p className="mt-2 text-sm leading-6 text-muted-fg">{contact.notes}</p> : null}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => beginEdit(contact)}>Edit</Button>
                  <Button variant="ghost" onClick={() => void deleteContact(contact.id)}>Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}

function HistoryPanel({ token, pushToast, onReuse }: { token: string; pushToast: ReturnType<typeof useToast>['pushToast']; onReuse: (entry: HistoryEntry) => void }) {
  const [query, setQuery] = useState('')
  const [entries, setEntries] = useState<HistoryEntry[]>([])

  const loadHistory = async (search?: string) => {
    const items = await listHistory(token, search)
    setEntries(items)
  }

  useEffect(() => {
    void loadHistory().catch(() => null)
  }, [])

  const search = async () => {
    await loadHistory(query)
    pushToast({ title: 'History updated', tone: 'neutral' })
  }

  return (
    <Panel className="space-y-5">
      <SectionHeader title="History" description="Search previous requests and reuse outputs." />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by keyword" />
        <Button onClick={search}>Search</Button>
      </div>
      <div className="grid gap-3">
        {entries.length === 0 ? <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-fg">No history entries yet.</p> : null}
        {entries.map((entry) => (
          <div key={entry.id} className="rounded-[24px] border border-border bg-panel p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Pill>{entry.request_type}</Pill>
                  <Pill>{new Date(entry.created_at).toLocaleString()}</Pill>
                </div>
                <p className="text-sm text-muted-fg">{entry.input_text}</p>
                <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-7 text-fg whitespace-pre-wrap">
                  {entry.output_text}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => copyToClipboard(entry.output_text, pushToast)}>Copy output</Button>
                <Button onClick={() => onReuse(entry)}>Reuse</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function SettingsPanel({ theme, onToggleTheme }: { theme: 'light' | 'dark'; onToggleTheme: () => void }) {
  return (
    <Panel className="space-y-5">
      <SectionHeader title="Settings" description="Update app preferences and verify runtime configuration." />
      <div className="grid gap-4 md:grid-cols-2">
        <InfoCard title="Theme" body={`Current theme: ${theme}.`} action={<Button variant="secondary" onClick={onToggleTheme}>Toggle theme</Button>} />
        <InfoCard title="API configuration" body="Set NEXT_PUBLIC_API_BASE_URL in the frontend environment and OPENAI_API_KEY in the backend environment." />
        <InfoCard title="Auth" body="Local JWT authentication is handled by the backend and stored in browser local storage." />
        <InfoCard title="Database" body="SQLite is the default, but DATABASE_URL can point to PostgreSQL later without changing the UI." />
      </div>
    </Panel>
  )
}

function SectionHeader({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-1 text-sm text-muted-fg">{description}</p>
    </div>
  )
}

function FieldCard({ title, actions, children }: { title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border border-border bg-muted/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-fg">{title}</h4>
        {actions}
      </div>
      {children}
    </div>
  )
}

function InfoCard({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-[24px] border border-border bg-muted/40 p-4">
      <h4 className="text-base font-semibold">{title}</h4>
      <p className="mt-2 text-sm leading-6 text-muted-fg">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

function CopyAction({ text }: { text: string }) {
  const { pushToast } = useToast()
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => {
        if (!text) return
        copyToClipboard(text, pushToast)
      }}
    >
      Copy
    </Button>
  )
}

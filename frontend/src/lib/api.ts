import type { Contact, EmailResult, GrammarResult, HistoryEntry, ToneChoice, User } from '@/lib/types'

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000/api'

type RequestOptions = RequestInit & {
  token?: string | null
}

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`)
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers
  })

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : await response.text()

  if (!response.ok) {
    const message = typeof payload === 'string' ? payload : payload.detail ?? 'Request failed'
    throw new Error(message)
  }

  return payload as T
}

export async function registerUser(input: { email: string; password: string; full_name: string }, token?: string | null) {
  return apiFetch<User>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
    token
  })
}

export async function loginUser(input: { email: string; password: string }) {
  return apiFetch<{ access_token: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

export async function fetchMe(token: string) {
  return apiFetch<User>('/auth/me', { token })
}

export async function correctGrammar(text: string, token: string) {
  return apiFetch<GrammarResult>('/ai/grammar', {
    method: 'POST',
    body: JSON.stringify({ text }),
    token
  })
}

export async function rewriteText(text: string, tone: ToneChoice, token: string) {
  return apiFetch<GrammarResult>('/ai/rewrite', {
    method: 'POST',
    body: JSON.stringify({ text, tone }),
    token
  })
}

export async function draftEmail(
  input: { recipient_name: string; context: string; purpose: string; tone: ToneChoice },
  token: string
) {
  return apiFetch<EmailResult>('/ai/email', {
    method: 'POST',
    body: JSON.stringify(input),
    token
  })
}

export async function listContacts(token: string) {
  return apiFetch<Contact[]>('/contacts', { token })
}

export async function createContact(
  input: { name: string; preferred_tone: ToneChoice; notes: string },
  token: string
) {
  return apiFetch<Contact>('/contacts', {
    method: 'POST',
    body: JSON.stringify(input),
    token
  })
}

export async function updateContact(
  contactId: string,
  input: { name: string; preferred_tone: ToneChoice; notes: string },
  token: string
) {
  return apiFetch<Contact>(`/contacts/${contactId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
    token
  })
}

export async function removeContact(contactId: string, token: string) {
  return apiFetch<void>(`/contacts/${contactId}`, {
    method: 'DELETE',
    token
  })
}

export async function listHistory(token: string, query?: string) {
  const suffix = query ? `?q=${encodeURIComponent(query)}` : ''
  return apiFetch<HistoryEntry[]>(`/history${suffix}`, { token })
}

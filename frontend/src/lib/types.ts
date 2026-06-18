export type ToneChoice = 'formal' | 'professional' | 'casual' | 'friendly' | 'concise'

export type AppSection = 'grammar' | 'rewrite' | 'email' | 'contacts' | 'history' | 'settings'

export interface User {
  id: string
  email: string
  full_name: string | null
  is_active: boolean
}

export interface Contact {
  id: string
  user_id: string
  name: string
  preferred_tone: ToneChoice
  notes: string | null
  created_at: string
  updated_at: string
}

export interface HistoryEntry {
  id: string
  request_type: string
  input_text: string
  output_text: string
  extra_payload: string | null
  contact_id: string | null
  created_at: string
}

export interface GrammarResult {
  text: string
}

export interface EmailResult {
  subject: string
  body: string
  applied_tone: ToneChoice
  contact_name: string | null
  contact_notes: string | null
}

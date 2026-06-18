'use client'

import type { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

function baseControlClassName() {
  return 'w-full rounded-2xl border border-border bg-panel px-4 py-3 text-sm text-fg outline-none transition placeholder:text-muted-fg focus:border-[hsl(var(--ring))] focus:ring-4 focus:ring-[color:color-mix(in_srgb,hsl(var(--ring))_18%,transparent)]'
}

export function Button({ className = '', variant = 'primary', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  const styles = {
    primary: 'bg-accent text-accentFg hover:opacity-95',
    secondary: 'bg-muted text-fg hover:bg-muted/80',
    ghost: 'bg-transparent text-fg hover:bg-muted'
  }

  return <button className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition ${styles[variant]} ${className}`} {...props} />
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${baseControlClassName()} ${className}`} {...props} />
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${baseControlClassName()} min-h-[160px] resize-y ${className}`} {...props} />
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${baseControlClassName()} ${className}`} {...props} />
}

export function Panel({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-[28px] border border-border bg-panel/90 p-5 shadow-glow ${className}`} {...props} />
}

export function Label({ className = '', ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={`mb-2 block text-sm font-medium text-muted-fg ${className}`} {...props} />
}

export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-fg">{children}</span>
}

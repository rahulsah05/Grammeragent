'use client'

import { AppFrame } from '@/components/app-frame'
import { AuthProvider } from '@/context/auth-context'
import { ThemeProvider } from '@/context/theme-context'
import { ToastProvider } from '@/context/toast-context'

export default function HomePage() {
  return (
    <ToastProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppFrame />
        </AuthProvider>
      </ThemeProvider>
    </ToastProvider>
  )
}

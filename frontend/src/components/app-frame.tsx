'use client'

import { AuthScreen } from '@/components/auth-screen'
import { Dashboard } from '@/components/dashboard'
import { useAuth } from '@/context/auth-context'

export function AppFrame() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  if (!user) {
    return <AuthScreen />
  }

  return <Dashboard />
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="rounded-[28px] border border-border bg-panel/90 px-6 py-5 text-sm text-muted-fg shadow-glow">
        Loading workspace...
      </div>
    </div>
  )
}

'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchMe, loginUser, registerUser } from '@/lib/api'
import { clearToken, readToken, writeToken } from '@/lib/storage'
import type { User } from '@/lib/types'
import { useToast } from '@/context/toast-context'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (payload: { email: string; password: string; full_name: string }) => Promise<void>
  signOut: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { pushToast } = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const existingToken = readToken()
    if (!existingToken) {
      setLoading(false)
      return
    }

    setToken(existingToken)
    fetchMe(existingToken)
      .then(setUser)
      .catch(() => {
        clearToken()
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const refreshUser = async () => {
    if (!token) return
    const currentUser = await fetchMe(token)
    setUser(currentUser)
  }

  const signIn = async (email: string, password: string) => {
    const response = await loginUser({ email, password })
    writeToken(response.access_token)
    setToken(response.access_token)
    const currentUser = await fetchMe(response.access_token)
    setUser(currentUser)
    pushToast({ title: 'Signed in', description: `Welcome back, ${currentUser.full_name ?? currentUser.email}.`, tone: 'success' })
  }

  const signUp = async (payload: { email: string; password: string; full_name: string }) => {
    await registerUser(payload)
    pushToast({ title: 'Account created', description: 'You can sign in with your new account now.', tone: 'success' })
  }

  const signOut = () => {
    clearToken()
    setToken(null)
    setUser(null)
    pushToast({ title: 'Signed out', tone: 'neutral' })
  }

  const value = useMemo(
    () => ({ user, token, loading, signIn, signUp, signOut, refreshUser }),
    [user, token, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return value
}

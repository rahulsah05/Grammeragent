const TOKEN_KEY = 'aica_token'
const THEME_KEY = 'aica_theme'

export function readToken() {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function writeToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY)
}

export function readTheme() {
  if (typeof window === 'undefined') return 'light'
  return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

export function writeTheme(theme: 'light' | 'dark') {
  window.localStorage.setItem(THEME_KEY, theme)
}

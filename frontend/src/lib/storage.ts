import type { AuthState } from './types'

const KEY = 'lms_auth'

export function loadAuthState(): AuthState {
  if (typeof window === 'undefined') {
    return { accessToken: null, refreshToken: null, user: null }
  }

  const raw = window.localStorage.getItem(KEY)
  if (!raw) {
    return { accessToken: null, refreshToken: null, user: null }
  }

  try {
    return JSON.parse(raw) as AuthState
  } catch {
    return { accessToken: null, refreshToken: null, user: null }
  }
}

export function saveAuthState(state: AuthState) {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.setItem(KEY, JSON.stringify(state))
}

export function clearAuthState() {
  if (typeof window === 'undefined') {
    return
  }
  window.localStorage.removeItem(KEY)
}

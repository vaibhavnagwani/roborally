export type UserSession = { userId: string; displayName: string }

const KEY = 'rr_user'

export function getUser(): UserSession | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try { return JSON.parse(raw) as UserSession } catch { return null }
}

export function setUser(user: UserSession) {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY, JSON.stringify(user))
}

export function clearUser() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(KEY)
}


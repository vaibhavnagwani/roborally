import { User, UserSession } from '../../types/api'

const TOKEN_KEY = 'rr_jwt_token'
const USER_KEY = 'rr_user_session'

/**
 * JWT Authentication Utilities
 * Provides token storage, validation, and session management for JWT-based authentication
 */

/**
 * Get the stored JWT token from localStorage
 * @returns JWT token string or null if not found
 */
export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

/**
 * Store JWT token in localStorage
 * @param token JWT token string
 */
export function setToken(token: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(TOKEN_KEY, token)
}

/**
 * Remove JWT token from localStorage
 */
export function clearToken(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(TOKEN_KEY)
}

/**
 * Get the stored user session from localStorage
 * @returns UserSession object or null if not found or invalid
 */
export function getUser(): User | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    const session = JSON.parse(raw) as UserSession
    return session.user
  } catch {
    return null
  }
}

/**
 * Get the complete user session (token + user) from localStorage
 * @returns UserSession object or null if not found or invalid
 */
export function getSession(): UserSession | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserSession
  } catch {
    return null
  }
}

/**
 * Store complete user session (token + user) in localStorage
 * @param session UserSession object containing token and user data
 */
export function setSession(session: UserSession): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(USER_KEY, JSON.stringify(session))
  localStorage.setItem(TOKEN_KEY, session.token)
}

/**
 * Clear all authentication data from localStorage
 */
export function clearSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(TOKEN_KEY)
}

/**
 * Check if user is currently authenticated
 * @returns true if valid token and user session exist
 */
export function isAuthenticated(): boolean {
  const token = getToken()
  const user = getUser()
  
  if (!token || !user) {
    return false
  }
  
  // Check if token is expired
  if (isTokenExpired(token)) {
    clearSession()
    return false
  }
  
  return true
}

/**
 * Parse JWT token payload without verification
 * @param token JWT token string
 * @returns Decoded payload object or null if invalid
 */
function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }
    
    const payload = parts[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

/**
 * Check if JWT token is expired
 * @param token JWT token string
 * @returns true if token is expired or invalid
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJwtPayload(token)
  if (!payload || typeof payload.exp !== 'number') {
    return true
  }
  
  const currentTime = Math.floor(Date.now() / 1000)
  return payload.exp < currentTime
}

/**
 * Get token expiration date
 * @param token JWT token string
 * @returns Date object or null if token is invalid
 */
export function getTokenExpiration(token: string): Date | null {
  const payload = parseJwtPayload(token)
  if (!payload || typeof payload.exp !== 'number') {
    return null
  }
  
  return new Date(payload.exp * 1000)
}

/**
 * Get username from JWT token
 * @param token JWT token string
 * @returns username string or null if token is invalid
 */
export function getUsernameFromToken(token: string): string | null {
  const payload = parseJwtPayload(token)
  if (!payload) {
    return null
  }
  
  const sub = payload.sub
  const username = payload.username
  
  if (typeof sub === 'string') return sub
  if (typeof username === 'string') return username
  
  return null
}

/**
 * Validate token format and expiration
 * @param token JWT token string
 * @returns true if token has valid format and is not expired
 */
export function validateToken(token: string): boolean {
  if (!token || typeof token !== 'string') {
    return false
  }
  
  // Check JWT format (3 parts separated by dots)
  const parts = token.split('.')
  if (parts.length !== 3) {
    return false
  }
  
  // Check if token is expired
  return !isTokenExpired(token)
}

/**
 * Auto-logout if token is expired
 * Should be called periodically or on API requests
 */
export function checkTokenExpiration(): void {
  const token = getToken()
  if (token && isTokenExpired(token)) {
    clearSession()
    // Optionally redirect to login page or dispatch logout event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:token-expired'))
    }
  }
}

// Legacy compatibility functions for existing code
/**
 * @deprecated Use getUser() instead
 */
export function setUser(user: { userId: string; displayName: string }): void {
  console.warn('setUser is deprecated. Use setSession() with proper UserSession instead.')
  // For backward compatibility, create a minimal session
  const session: UserSession = {
    token: '', // Empty token for legacy compatibility
    user: {
      id: user.userId,
      username: '', // Empty username for legacy compatibility
      nickName: user.displayName
    }
  }
  setSession(session)
}

/**
 * @deprecated Use clearSession() instead
 */
export function clearUser(): void {
  console.warn('clearUser is deprecated. Use clearSession() instead.')
  clearSession()
}


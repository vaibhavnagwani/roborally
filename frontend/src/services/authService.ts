import { http } from './http'
import type { RegisterUserInput, LoginRequest, AuthResponse, LoginResponse } from '@/types/api'

/**
 * Authentication API Service
 * Handles user registration, login, and logout operations
 */
export const authService = {
  /**
   * Register a new user account
   * @param input Registration data (username, password, nickname)
   * @returns Promise with authentication response containing token and user data
   */
  register: async (input: RegisterUserInput): Promise<AuthResponse> => {
    const res = await http.post<AuthResponse>('/api/auth/register', {
      username: input.username,
      password: input.password,
      nickname: input.nickname,
    })
    return res.data
  },

  /**
   * Login with username and password
   * @param input Login credentials (username, password)
   * @returns Promise with login response containing token and user data
   */
  login: async (input: LoginRequest): Promise<LoginResponse> => {
    const res = await http.post<LoginResponse>('/api/auth/login', {
      username: input.username,
      password: input.password,
    })
    return res.data
  },

  /**
   * Logout current user
   * Invalidates the JWT token on the server
   * @returns Promise that resolves when logout is complete
   */
  logout: async (): Promise<void> => {
    try {
      await http.post('/api/auth/logout')
    } catch (error) {
      // Even if server logout fails, we should clear local session
      console.warn('Server logout failed, but clearing local session:', error)
    } finally {
      // Always clear local session data
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rr_jwt_token')
        localStorage.removeItem('rr_user_session')
        window.dispatchEvent(new CustomEvent('auth:logout'))
      }
    }
  },
}

/**
 * Authentication error type for form validation
 */
export interface AuthError {
  message: string
  status?: number
  fieldErrors?: Record<string, string>
  details?: unknown
  field?: string // For backward compatibility with existing forms
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use authService.login() instead
 */
export const loginUser = async (input: LoginRequest): Promise<LoginResponse> => {
  console.warn('loginUser() is deprecated. Use authService.login() instead.')
  return authService.login(input)
}

/**
 * Legacy function for backward compatibility
 * @deprecated Use authService.register() instead
 */
export const registerUser = async (input: RegisterUserInput): Promise<AuthResponse> => {
  console.warn('registerUser() is deprecated. Use authService.register() instead.')
  return authService.register(input)
}

/**
 * Extract field-specific error from AuthError
 * @param error AuthError object
 * @param fieldName Field name to get error for
 * @returns Field error message or null
 */
export function getFieldError(error: AuthError | null, fieldName: string): string | null {
  if (!error) return null
  
  // Check if there are field-specific errors
  if (error.fieldErrors && error.fieldErrors[fieldName]) {
    return error.fieldErrors[fieldName]
  }
  
  // For backward compatibility, check if the general message mentions the field
  if (error.message && error.message.toLowerCase().includes(fieldName.toLowerCase())) {
    return error.message
  }
  
  return null
}

/**
 * Extract general error message from AuthError
 * @param error AuthError object
 * @returns General error message or null
 */
export function getGeneralError(error: AuthError | null): string | null {
  if (!error) return null
  
  // If there are field errors, don't show general error
  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    return null
  }
  
  return error.message || 'An unexpected error occurred'
}

export type { RegisterUserInput, LoginRequest, AuthResponse, LoginResponse }
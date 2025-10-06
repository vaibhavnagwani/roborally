import { http } from './http'
import { 
  RegisterUserInput, 
  LoginRequest, 
  AuthResponse, 
  LoginResponse,
  UserSession 
} from '../types/api'
import { 
  setSession, 
  clearSession, 
  getToken,
  checkTokenExpiration 
} from '../app/services/auth'

/**
 * Authentication API Service
 * Handles registration, login, and logout API calls with proper error handling
 */

export interface AuthError {
  message: string
  field?: string
  code?: string
}

/**
 * Register a new user account
 * @param userData Registration data (username, password, nickname)
 * @returns Promise with authentication response containing token and user data
 * @throws AuthError with specific error details
 */
export async function registerUser(userData: RegisterUserInput): Promise<AuthResponse> {
  try {
    const response = await http.post<AuthResponse>('/api/auth/register', userData)
    
    // Store the session data
    const session: UserSession = {
      token: response.data.token,
      user: response.data.user
    }
    setSession(session)
    
    return response.data
  } catch (error: any) {
    throw mapAuthError(error, 'Registration failed')
  }
}

/**
 * Authenticate user with username and password
 * @param credentials Login credentials (username, password)
 * @returns Promise with login response containing token and user data
 * @throws AuthError with specific error details
 */
export async function loginUser(credentials: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await http.post<LoginResponse>('/api/auth/login', credentials)
    
    // Store the session data
    const session: UserSession = {
      token: response.data.token,
      user: response.data.user
    }
    setSession(session)
    
    return response.data
  } catch (error: any) {
    throw mapAuthError(error, 'Login failed')
  }
}

/**
 * Logout current user and invalidate token
 * @returns Promise that resolves when logout is complete
 * @throws AuthError if logout request fails
 */
export async function logoutUser(): Promise<void> {
  const token = getToken()
  
  try {
    // Only make API call if we have a token
    if (token) {
      await http.post('/api/auth/logout', {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
    }
  } catch (error: any) {
    // Log the error but don't throw - we still want to clear local session
    console.warn('Logout API call failed:', error)
  } finally {
    // Always clear local session regardless of API call result
    clearSession()
  }
}

/**
 * Check if current session is valid and refresh if needed
 * @returns Promise<boolean> indicating if session is valid
 */
export async function validateSession(): Promise<boolean> {
  checkTokenExpiration()
  
  const token = getToken()
  if (!token) {
    return false
  }
  
  try {
    // Make a simple authenticated request to validate token
    await http.get('/api/auth/validate', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    return true
  } catch (error) {
    // Token is invalid, clear session
    clearSession()
    return false
  }
}

/**
 * Map API errors to AuthError format
 * @param error Raw error from API call
 * @param fallbackMessage Default message if error parsing fails
 * @returns AuthError with structured error information
 */
function mapAuthError(error: any, fallbackMessage: string): AuthError {
  // Handle our custom ApiError format from http interceptor
  if (error && typeof error === 'object') {
    const authError: AuthError = {
      message: error.message || fallbackMessage
    }
    
    // Extract field and code from error details if available
    if (error.details && typeof error.details === 'object') {
      const details = error.details as any
      if (details.field) {
        authError.field = details.field
      }
      if (details.code) {
        authError.code = details.code
      }
    }
    
    // Handle specific HTTP status codes
    if (error.status === 409) {
      authError.message = error.message || 'Username already exists'
      authError.code = authError.code || 'USERNAME_TAKEN'
    } else if (error.status === 401) {
      authError.message = error.message || 'Invalid username or password'
      authError.code = authError.code || 'INVALID_CREDENTIALS'
    } else if (error.status === 400) {
      authError.message = error.message || 'Invalid input data'
      authError.code = authError.code || 'INVALID_INPUT'
    }
    
    return authError
  }
  
  // Fallback for unexpected error formats
  return {
    message: fallbackMessage,
    code: 'UNKNOWN_ERROR'
  }
}

/**
 * Setup automatic token validation
 * Call this once when the app initializes to set up periodic token checking
 */
export function setupTokenValidation(): void {
  // Check token expiration every 5 minutes
  const interval = setInterval(() => {
    checkTokenExpiration()
  }, 5 * 60 * 1000)
  
  // Clear interval when page unloads
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      clearInterval(interval)
    })
  }
}

/**
 * Get authorization header for authenticated requests
 * @returns Authorization header object or empty object if no token
 */
export function getAuthHeaders(): { Authorization?: string } {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/**
 * Utility function to extract field-specific errors from AuthError
 * Useful for form validation display
 * @param error AuthError object
 * @param field Field name to check for errors
 * @returns Error message for the field or null if no error
 */
export function getFieldError(error: AuthError | null, field: string): string | null {
  if (!error) return null
  if (error.field === field) return error.message
  return null
}

/**
 * Utility function to check if error is related to a specific field
 * @param error AuthError object
 * @param field Field name to check
 * @returns true if error is for the specified field
 */
export function isFieldError(error: AuthError | null, field: string): boolean {
  return error?.field === field
}

/**
 * Utility function to get general (non-field-specific) error message
 * @param error AuthError object
 * @returns General error message or null if error is field-specific
 */
export function getGeneralError(error: AuthError | null): string | null {
  if (!error) return null
  if (error.field) return null // This is a field-specific error
  return error.message
}
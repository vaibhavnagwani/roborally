import axios, { AxiosError, AxiosInstance } from 'axios'

const baseURL = process.env.NEXT_PUBLIC_API_BASE ? process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, '') : 'http://localhost:8080'

export interface ApiError {
  status: number
  message: string
  details?: unknown
  fieldErrors?: Record<string, string>
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const maybe = (data as { message?: unknown }).message
    if (typeof maybe === 'string' && maybe.trim()) return maybe
  }
  return fallback
}

const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: false, // flip to true if backend starts using cookies/sessions
  headers: { Accept: 'application/json' },
})

// Helper function to check if token is expired
function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true
    
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')))
    const currentTime = Math.floor(Date.now() / 1000)
    return payload.exp < currentTime
  } catch {
    return true
  }
}

// Request interceptor to add JWT token to requests
http.interceptors.request.use(
  (config) => {
    // Only add token if we're in browser environment
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('rr_jwt_token')
      if (token) {
        // Check if token is expired before making request
        if (isTokenExpired(token)) {
          // Token is expired, clear session and redirect to login
          localStorage.removeItem('rr_jwt_token')
          localStorage.removeItem('rr_user_session')
          window.dispatchEvent(new CustomEvent('auth:token-expired'))
          
          const currentPath = window.location.pathname
          if (currentPath !== '/login' && currentPath !== '/signup') {
            window.location.href = '/login'
          }
          
          return Promise.reject(new Error('Token expired'))
        }
        
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling and token validation
http.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const data: unknown = error.response?.data
    const apiErr: ApiError = {
      status: error.response?.status || 0,
      message: extractErrorMessage(data, error.message || 'Request failed'),
      details: data,
    }
    
    // Extract field errors if present in response
    if (data && typeof data === 'object' && 'fieldErrors' in data) {
      const fieldErrors = (data as { fieldErrors?: unknown }).fieldErrors
      if (fieldErrors && typeof fieldErrors === 'object') {
        apiErr.fieldErrors = fieldErrors as Record<string, string>
      }
    }
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      // Token is invalid or expired, clear session
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rr_jwt_token')
        localStorage.removeItem('rr_user_session')
        // Dispatch events for components to react to logout
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
        window.dispatchEvent(new CustomEvent('auth:token-expired'))
        
        // Redirect to login page if not already there
        const currentPath = window.location.pathname
        if (currentPath !== '/login' && currentPath !== '/signup') {
          window.location.href = '/login'
        }
      }
    }
    
    // Handle other authentication-related errors
    if (error.response?.status === 403) {
      // Forbidden - user doesn't have permission
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:forbidden'))
      }
    }
    
    return Promise.reject(apiErr)
  }
)

export { http }

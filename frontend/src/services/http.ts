import axios, { AxiosError, AxiosInstance } from 'axios'

const baseURL = process.env.NEXT_PUBLIC_API_BASE ? process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, '') : ''

export interface ApiError {
  status: number
  message: string
  details?: unknown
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

// Request interceptor to add JWT token to requests
http.interceptors.request.use(
  (config) => {
    // Only add token if we're in browser environment
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('rr_jwt_token')
      if (token) {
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
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      // Token is invalid or expired, clear session
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rr_jwt_token')
        localStorage.removeItem('rr_user_session')
        // Dispatch event for components to react to logout
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      }
    }
    
    return Promise.reject(apiErr)
  }
)

export { http }

import { ApiError } from './http'

/**
 * Authentication utility functions for handling auth-related errors and operations
 */

/**
 * Handle authentication errors consistently across services
 * @param error The error thrown by an API call
 * @returns A user-friendly error message
 */
export function handleAuthError(error: unknown): string {
  if (error instanceof Error && error.message === 'Token expired') {
    return 'Your session has expired. Please log in again.'
  }
  
  const apiError = error as ApiError
  
  switch (apiError.status) {
    case 401:
      return 'Authentication required. Please log in.'
    case 403:
      return 'You do not have permission to perform this action.'
    case 404:
      return 'The requested resource was not found.'
    case 409:
      return 'This action conflicts with the current state. Please try again.'
    case 422:
      return 'Invalid data provided. Please check your input.'
    case 429:
      return 'Too many requests. Please wait a moment and try again.'
    case 500:
      return 'Server error. Please try again later.'
    default:
      return apiError.message || 'An unexpected error occurred.'
  }
}

/**
 * Check if an error is authentication-related
 * @param error The error to check
 * @returns true if the error is authentication-related
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof Error && error.message === 'Token expired') {
    return true
  }
  
  const apiError = error as ApiError
  return apiError.status === 401 || apiError.status === 403
}

/**
 * Retry an API call with authentication error handling
 * @param apiCall The API call function to retry
 * @param maxRetries Maximum number of retries (default: 1)
 * @returns Promise with the API call result
 */
export async function retryWithAuth<T>(
  apiCall: () => Promise<T>,
  maxRetries: number = 1
): Promise<T> {
  let lastError: unknown
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall()
    } catch (error) {
      lastError = error
      
      // Don't retry authentication errors
      if (isAuthError(error)) {
        throw error
      }
      
      // Don't retry on last attempt
      if (attempt === maxRetries) {
        throw error
      }
      
      // Wait before retrying (exponential backoff)
      const delay = Math.min(1000 * Math.pow(2, attempt), 5000)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  
  throw lastError
}

/**
 * Execute an API call with automatic authentication error handling
 * @param apiCall The API call function to execute
 * @param errorContext Context for error messages (e.g., 'creating game')
 * @returns Promise with the API call result
 */
export async function withAuthHandling<T>(
  apiCall: () => Promise<T>,
  errorContext?: string
): Promise<T> {
  try {
    return await apiCall()
  } catch (error) {
    const message = handleAuthError(error)
    const contextMessage = errorContext ? `Error ${errorContext}: ${message}` : message
    
    // Re-throw with enhanced error message
    const enhancedError = new Error(contextMessage)
    ;(enhancedError as Error & { originalError: unknown }).originalError = error
    throw enhancedError
  }
}
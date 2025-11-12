import { http, ApiError } from './http'
import type { DeleteAccountRequest, DeleteAccountResponse } from '@/types/api'

/**
 * Account API Service
 * Handles account management operations with JWT authentication
 */
export const accountService = {
  /**
   * Delete user account permanently
   * Requires authentication and password verification
   * @param data Account deletion data (password and confirmation)
   * @returns Promise with deletion confirmation message
   */
  deleteAccount: async (data: DeleteAccountRequest): Promise<DeleteAccountResponse> => {
    try {
      // Validate input data
      if (!data.password) {
        throw new Error('Password is required for account deletion')
      }

      if (!data.confirmation) {
        throw new Error('Confirmation text is required for account deletion')
      }

      if (data.confirmation !== 'DELETE_MY_ACCOUNT') {
        throw new Error('Confirmation text must be exactly "DELETE_MY_ACCOUNT"')
      }

      // Make the DELETE request with headers as specified in the API
      const res = await http.delete<DeleteAccountResponse>('/api/account', {
        headers: {
          'password': data.password,
          'confirmation': data.confirmation,
        },
      })

      // Clear local session data after successful deletion
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rr_jwt_token')
        localStorage.removeItem('rr_user_session')
        // Dispatch event to notify components of account deletion
        window.dispatchEvent(new CustomEvent('auth:account-deleted'))
      }

      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }

      const apiError = error as ApiError
      
      // Handle specific API errors
      if (apiError.status === 400) {
        // Field validation errors
        if (apiError.fieldErrors) {
          const fieldError = Object.values(apiError.fieldErrors)[0]
          throw new Error(fieldError || apiError.message)
        }
        
        // Handle specific validation errors
        if (apiError.message.toLowerCase().includes('password')) {
          throw new Error('Password is required for account deletion')
        }
        
        if (apiError.message.toLowerCase().includes('confirmation')) {
          throw new Error('Confirmation text must be exactly "DELETE_MY_ACCOUNT"')
        }
        
        throw new Error(apiError.message || 'Invalid input data')
      }
      
      if (apiError.status === 401) {
        // Could be invalid token or incorrect password
        if (apiError.message.toLowerCase().includes('password')) {
          throw new Error('Password is incorrect')
        }
        throw new Error('Authentication required. Please log in again.')
      }

      if (apiError.status === 403) {
        throw new Error('You do not have permission to delete this account')
      }

      // Generic error handling
      throw new Error(apiError.message || 'Failed to delete account')
    }
  },
}

/**
 * Account service error type for form validation
 */
export interface AccountServiceError {
  message: string
  status?: number
  fieldErrors?: Record<string, string>
  details?: unknown
  field?: string
}

/**
 * Extract field-specific error from AccountServiceError
 * @param error AccountServiceError object
 * @param fieldName Field name to get error for
 * @returns Field error message or null
 */
export function getAccountFieldError(error: AccountServiceError | null, fieldName: string): string | null {
  if (!error) return null
  
  // Check if there are field-specific errors
  if (error.fieldErrors && error.fieldErrors[fieldName]) {
    return error.fieldErrors[fieldName]
  }
  
  // Check if the general message mentions the field
  if (error.message && error.message.toLowerCase().includes(fieldName.toLowerCase())) {
    return error.message
  }
  
  return null
}

/**
 * Extract general error message from AccountServiceError
 * @param error AccountServiceError object
 * @returns General error message or null
 */
export function getAccountGeneralError(error: AccountServiceError | null): string | null {
  if (!error) return null
  
  // If there are field errors, don't show general error
  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    return null
  }
  
  return error.message || 'An unexpected error occurred'
}

export type { DeleteAccountRequest, DeleteAccountResponse }
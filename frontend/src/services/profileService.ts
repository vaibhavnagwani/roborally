import { http, ApiError } from './http'
import type { User, UpdateProfileRequest, UpdateProfileResponse } from '@/types/api'

/**
 * Profile API Service
 * Handles user profile management operations with JWT authentication
 */
export const profileService = {
  /**
   * Get current user profile
   * Requires authentication
   * @returns Promise with user profile data
   */
  getCurrentProfile: async (): Promise<User> => {
    try {
      const res = await http.get<User>('/api/profile')
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      
      const apiError = error as ApiError
      if (apiError.status === 401) {
        throw new Error('Authentication required. Please log in again.')
      }
      
      throw new Error(apiError.message || 'Failed to fetch profile')
    }
  },

  /**
   * Update user profile (display name and/or password)
   * Requires authentication
   * @param data Profile update data
   * @returns Promise with updated user data and success message
   */
  updateProfile: async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
    try {
      // Validate input data
      if (!data.displayName && !data.newPassword) {
        throw new Error('At least one field (displayName or newPassword) must be provided')
      }

      if (data.newPassword && !data.currentPassword) {
        throw new Error('Current password is required when changing password')
      }

      // Prepare request payload
      const payload: UpdateProfileRequest = {}
      
      if (data.displayName !== undefined) {
        if (data.displayName.length < 2 || data.displayName.length > 60) {
          throw new Error('Display name must be between 2 and 60 characters')
        }
        payload.displayName = data.displayName
      }

      if (data.newPassword) {
        if (data.newPassword.length < 8) {
          throw new Error('New password must be at least 8 characters long')
        }
        payload.currentPassword = data.currentPassword
        payload.newPassword = data.newPassword
      }

      const res = await http.put<UpdateProfileResponse>('/api/profile', payload)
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
        throw new Error(apiError.message || 'Invalid input data')
      }
      
      if (apiError.status === 401) {
        // Could be invalid token or incorrect current password
        if (apiError.message.toLowerCase().includes('password')) {
          throw new Error('Current password is incorrect')
        }
        throw new Error('Authentication required. Please log in again.')
      }

      if (apiError.status === 403) {
        throw new Error('You do not have permission to update this profile')
      }

      // Generic error handling
      throw new Error(apiError.message || 'Failed to update profile')
    }
  },
}

/**
 * Profile service error type for form validation
 */
export interface ProfileServiceError {
  message: string
  status?: number
  fieldErrors?: Record<string, string>
  details?: unknown
  field?: string
}

/**
 * Extract field-specific error from ProfileServiceError
 * @param error ProfileServiceError object
 * @param fieldName Field name to get error for
 * @returns Field error message or null
 */
export function getProfileFieldError(error: ProfileServiceError | null, fieldName: string): string | null {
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
 * Extract general error message from ProfileServiceError
 * @param error ProfileServiceError object
 * @returns General error message or null
 */
export function getProfileGeneralError(error: ProfileServiceError | null): string | null {
  if (!error) return null
  
  // If there are field errors, don't show general error
  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    return null
  }
  
  return error.message || 'An unexpected error occurred'
}

export type { UpdateProfileRequest, UpdateProfileResponse }
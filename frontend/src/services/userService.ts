import { http, ApiError } from './http'
import type { User } from '@/types/api'

/**
 * User API Service
 * Handles user-related operations with JWT authentication
 */
export const userService = {
  /**
   * Get current user profile
   * Requires authentication
   * @returns Promise with user data
   */
  getProfile: async (): Promise<User> => {
    try {
      const res = await http.get<User>('/api/user/profile')
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      throw error
    }
  },

  /**
   * Get user by ID
   * Requires authentication
   * @param userId User ID to fetch
   * @returns Promise with user data
   */
  getById: async (userId: string): Promise<User> => {
    try {
      const res = await http.get<User>(`/api/user/${userId}`)
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 404) {
        throw new Error('User not found.')
      }
      throw error
    }
  },

  /**
   * Update user profile
   * Requires authentication
   * @param updates Partial user data to update
   * @returns Promise with updated user data
   */
  updateProfile: async (updates: Partial<Pick<User, 'nickName'>>): Promise<User> => {
    try {
      const res = await http.put<User>('/api/user/profile', updates)
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 403) {
        throw new Error('You do not have permission to update this profile.')
      }
      throw error
    }
  },

  /**
   * @deprecated This method is deprecated. Use authService.register() instead.
   * Create a new user (legacy method for backward compatibility)
   * @param nickName User nickname
   * @returns Promise with user data
   */
  create: async (nickName: string): Promise<User> => {
    console.warn('userService.create() is deprecated. Use authService.register() for new user registration.')
    try {
      const res = await http.post<User>('/api/user', { nickName })
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      throw error
    }
  },
}

export type { User }

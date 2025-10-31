"use client"
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, UserSession, UpdateProfileRequest, UpdateProfileResponse } from '../../types/api'
import { 
  getUser, 
  getSession, 
  setSession, 
  clearSession, 
  isAuthenticated,
  checkTokenExpiration 
} from '../services/auth'
import { profileService } from '../../services/profileService'
import { accountService } from '../../services/accountService'

interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  isLoading: boolean
  login: (session: UserSession) => void
  logout: () => void
  refreshAuth: () => void
  updateProfile: (data: UpdateProfileRequest) => Promise<UpdateProfileResponse>
  deleteAccount: (password: string) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const refreshAuth = () => {
    checkTokenExpiration()
    const currentUser = getUser()
    const authenticated = isAuthenticated()
    
    setUser(currentUser)
    setIsLoggedIn(authenticated)
  }

  const login = (session: UserSession) => {
    setSession(session)
    setUser(session.user)
    setIsLoggedIn(true)
  }

  const logout = () => {
    clearSession()
    setUser(null)
    setIsLoggedIn(false)
  }

  const updateProfile = async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
    const response = await profileService.updateProfile(data)
    
    // Update the user state with the new profile data
    if (response.user) {
      setUser(response.user)
      
      // Update the stored session with new user data
      const currentSession = getSession()
      if (currentSession) {
        const updatedSession: UserSession = {
          ...currentSession,
          user: response.user
        }
        setSession(updatedSession)
      }
    }
    
    return response
  }

  const deleteAccount = async (password: string): Promise<void> => {
    await accountService.deleteAccount({
      password,
      confirmation: 'DELETE_MY_ACCOUNT'
    })
    
    // Automatically logout after successful account deletion
    logout()
  }

  const refreshProfile = async (): Promise<void> => {
    if (!isLoggedIn) return
    
    try {
      const updatedUser = await profileService.getCurrentProfile()
      setUser(updatedUser)
      
      // Update the stored session with refreshed user data
      const currentSession = getSession()
      if (currentSession) {
        const updatedSession: UserSession = {
          ...currentSession,
          user: updatedUser
        }
        setSession(updatedSession)
      }
    } catch (error) {
      // If profile refresh fails due to auth issues, logout
      if (error instanceof Error && error.message.includes('Authentication required')) {
        logout()
      }
      throw error
    }
  }

  useEffect(() => {
    // Initial auth check
    refreshAuth()
    setIsLoading(false)

    // Listen for token expiration events
    const handleTokenExpired = () => {
      logout()
    }

    // Listen for account deletion events
    const handleAccountDeleted = () => {
      logout()
    }

    window.addEventListener('auth:token-expired', handleTokenExpired)
    window.addEventListener('auth:account-deleted', handleAccountDeleted)

    // Periodic token expiration check (every 5 minutes)
    const interval = setInterval(() => {
      checkTokenExpiration()
      if (!isAuthenticated()) {
        logout()
      }
    }, 5 * 60 * 1000)

    return () => {
      window.removeEventListener('auth:token-expired', handleTokenExpired)
      window.removeEventListener('auth:account-deleted', handleAccountDeleted)
      clearInterval(interval)
    }
  }, [])

  const value: AuthContextType = {
    user,
    isLoggedIn,
    isLoading,
    login,
    logout,
    refreshAuth,
    updateProfile,
    deleteAccount,
    refreshProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
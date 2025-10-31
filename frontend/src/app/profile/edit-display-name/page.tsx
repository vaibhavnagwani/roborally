"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/app/contexts/AuthContext'
import { UpdateProfileRequest } from '@/types/api'
import { ProfileServiceError, getProfileFieldError, getProfileGeneralError } from '@/services/profileService'
import styles from '../shared.module.css'

interface FormData {
  displayName: string
}

interface ValidationErrors {
  displayName?: string
  general?: string
}

export default function ChangeDisplayNamePage() {
  const { user, isLoggedIn, updateProfile } = useAuth()
  const router = useRouter()
  
  const [formData, setFormData] = useState<FormData>({
    displayName: user?.nickName || ''
  })
  
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState({ displayName: false })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [apiError, setApiError] = useState<ProfileServiceError | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/login')
      return
    }
    
    if (user) {
      setFormData({ displayName: user.nickName })
    }
  }, [isLoggedIn, user, router])

  // Clear success message after timeout
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [success])

  // Merge client-side validation errors with API errors
  const getFieldError = (field: keyof FormData): string | undefined => {
    if (errors[field]) return errors[field]
    if (apiError) {
      const apiFieldError = getProfileFieldError(apiError, field)
      if (apiFieldError) return apiFieldError
    }
    return undefined
  }

  const getGeneralError = (): string | undefined => {
    if (errors.general) return errors.general
    if (apiError) {
      const apiGeneralError = getProfileGeneralError(apiError)
      if (apiGeneralError) return apiGeneralError
    }
    return undefined
  }

  const isFieldValid = (field: keyof FormData): boolean => {
    const hasValue = formData[field].trim().length > 0
    const hasError = getFieldError(field) !== undefined
    const isTouched = touched[field] || apiError !== null
    return hasValue && !hasError && isTouched
  }

  const validateField = (field: keyof FormData, value: string): string | undefined => {
    switch (field) {
      case 'displayName':
        if (!value.trim()) return 'Display name is required'
        if (value.length < 2) return 'Display name must be at least 2 characters'
        if (value.length > 60) return 'Display name must be less than 60 characters'
        return undefined
      default:
        return undefined
    }
  }

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
    if (apiError) {
      setApiError(null)
    }
  }

  const handleBlur = (field: keyof FormData) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const error = validateField(field, formData[field])
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {}
    let isValid = true

    const displayNameError = validateField('displayName', formData.displayName)
    if (displayNameError) {
      newErrors.displayName = displayNameError
      isValid = false
    }

    setErrors(newErrors)
    setTouched({ displayName: true })
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    // Check if display name actually changed
    if (formData.displayName === user?.nickName) {
      setErrors({ general: 'No changes to save' })
      return
    }

    setLoading(true)
    setApiError(null)

    try {
      const updateData: UpdateProfileRequest = {
        displayName: formData.displayName
      }
      
      await updateProfile(updateData)
      setSuccess('Display name updated successfully')
      
      // Redirect back to profile after success
      setTimeout(() => {
        router.push('/profile')
      }, 2000)
    } catch (error) {
      setApiError(error as ProfileServiceError)
    } finally {
      setLoading(false)
    }
  }

  if (!isLoggedIn || !user) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.formContainer}>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Change Display Name</h1>
          <p className={styles.subtitle}>
            Update how other players see you in games
          </p>
        </div>

        {success && (
          <div className={styles.successMessage} role="alert">
            {success}
          </div>
        )}

        <div className={styles.formContainer}>
          <form onSubmit={handleSubmit} className={styles.form}>
            {getGeneralError() && (
              <div className={styles.errorMessage} role="alert">
                {getGeneralError()}
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="displayName" className={styles.label}>
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                value={formData.displayName}
                onChange={(e) => handleInputChange('displayName', e.target.value)}
                onBlur={() => handleBlur('displayName')}
                className={`${styles.input} ${getFieldError('displayName') ? styles.inputError : ''}`}
                placeholder="Enter your display name"
                required
                aria-describedby={getFieldError('displayName') ? 'displayName-error' : 'displayName-hint'}
                disabled={loading}
              />
              {getFieldError('displayName') && (touched.displayName || apiError) && (
                <div id="displayName-error" className={styles.fieldError} role="alert">
                  {getFieldError('displayName')}
                </div>
              )}
              {isFieldValid('displayName') && (
                <div className={styles.fieldSuccess} role="status">
                  Display name looks good
                </div>
              )}
              {!getFieldError('displayName') && !isFieldValid('displayName') && (
                <div id="displayName-hint" className={styles.fieldHint}>
                  This is how other players will see you in games
                </div>
              )}
            </div>

            <div className={styles.formActions}>
              <Link href="/profile" className={`btn btn-secondary ${styles.cancelButton}`}>
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className={`btn btn-primary ${styles.saveButton}`}
              >
                {loading ? 'Updating...' : 'Update Display Name'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
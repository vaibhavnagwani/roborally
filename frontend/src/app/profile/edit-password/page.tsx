"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/app/contexts/AuthContext'
import { UpdateProfileRequest } from '@/types/api'
import { ProfileServiceError, getProfileFieldError, getProfileGeneralError } from '@/services/profileService'
import styles from '../shared.module.css'

interface FormData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

interface ValidationErrors {
  currentPassword?: string
  newPassword?: string
  confirmPassword?: string
  general?: string
}

interface PasswordStrength {
  score: number // 0-4
  feedback: string[]
  isValid: boolean
}

export default function ChangePasswordPage() {
  const { user, isLoggedIn, updateProfile } = useAuth()
  const router = useRouter()

  const [formData, setFormData] = useState<FormData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [apiError, setApiError] = useState<ProfileServiceError | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/login')
    }
  }, [isLoggedIn, router])

  // Clear success message after timeout
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [success])

  // Password strength validation
  const validatePasswordStrength = (password: string): PasswordStrength => {
    const feedback: string[] = []
    let score = 0

    if (password.length >= 8) {
      score++
    } else {
      feedback.push('At least 8 characters')
    }

    if (/[A-Z]/.test(password)) {
      score++
    } else {
      feedback.push('One uppercase letter')
    }

    if (/[a-z]/.test(password)) {
      score++
    } else {
      feedback.push('One lowercase letter')
    }

    if (/\d/.test(password)) {
      score++
    } else {
      feedback.push('One number')
    }

    return {
      score,
      feedback,
      isValid: score === 4
    }
  }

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
      case 'currentPassword':
        if (!value) return 'Current password is required'
        return undefined

      case 'newPassword':
        if (!value) return 'New password is required'
        const strength = validatePasswordStrength(value)
        if (!strength.isValid) return 'Password does not meet requirements'
        return undefined

      case 'confirmPassword':
        if (!value) return 'Please confirm your new password'
        if (value !== formData.newPassword) return 'Passwords do not match'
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

    Object.keys(formData).forEach(key => {
      const field = key as keyof FormData
      const error = validateField(field, formData[field])
      if (error) {
        newErrors[field] = error
        isValid = false
      }
    })

    setErrors(newErrors)
    setTouched({
      currentPassword: true,
      newPassword: true,
      confirmPassword: true
    })

    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    setApiError(null)

    try {
      const updateData: UpdateProfileRequest = {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      }

      await updateProfile(updateData)
      setSuccess('Password updated successfully')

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

  const passwordStrength = validatePasswordStrength(formData.newPassword)
  const showPasswordStrength = formData.newPassword.length > 0

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Change Password</h1>
          <p className={styles.subtitle}>
            Enter your current password and choose a new secure password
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

            {/* Current Password Field */}
            <div className={styles.formGroup}>
              <label htmlFor="currentPassword" className={styles.label}>
                Current Password
              </label>
              <input
                id="currentPassword"
                type="password"
                value={formData.currentPassword}
                onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                onBlur={() => handleBlur('currentPassword')}
                className={`${styles.input} ${getFieldError('currentPassword') ? styles.inputError : ''}`}
                placeholder="Enter your current password"
                required
                aria-describedby={getFieldError('currentPassword') ? 'currentPassword-error' : undefined}
                disabled={loading}
              />
              {getFieldError('currentPassword') && (touched.currentPassword || apiError) && (
                <div id="currentPassword-error" className={styles.fieldError} role="alert">
                  {getFieldError('currentPassword')}
                </div>
              )}
              {isFieldValid('currentPassword') && (
                <div className={styles.fieldSuccess} role="status">
                  Current password entered
                </div>
              )}
            </div>

            {/* New Password Field */}
            <div className={styles.formGroup}>
              <label htmlFor="newPassword" className={styles.label}>
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                onBlur={() => handleBlur('newPassword')}
                className={`${styles.input} ${getFieldError('newPassword') ? styles.inputError : ''}`}
                placeholder="Enter your new password"
                required
                aria-describedby={getFieldError('newPassword') ? 'newPassword-error' : showPasswordStrength ? 'password-strength' : undefined}
                disabled={loading}
              />
              {getFieldError('newPassword') && (touched.newPassword || apiError) && (
                <div id="newPassword-error" className={styles.fieldError} role="alert">
                  {getFieldError('newPassword')}
                </div>
              )}
              {isFieldValid('newPassword') && passwordStrength.isValid && (
                <div className={styles.fieldSuccess} role="status">
                  Strong password selected
                </div>
              )}
              {showPasswordStrength && (
                <div id="password-strength" className={styles.passwordStrength}>
                  <div className={styles.strengthMeter}>
                    <div
                      className={`${styles.strengthBar} ${styles[`strength${passwordStrength.score}`]}`}
                      style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                    />
                  </div>
                  <div className={styles.strengthText}>
                    {passwordStrength.isValid ? (
                      <span className={styles.strengthValid}>Strong password</span>
                    ) : (
                      <span className={styles.strengthWeak}>Missing: {passwordStrength.feedback.join(', ')}</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Field */}
            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword" className={styles.label}>
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                className={`${styles.input} ${getFieldError('confirmPassword') ? styles.inputError : ''}`}
                placeholder="Confirm your new password"
                required
                aria-describedby={getFieldError('confirmPassword') ? 'confirmPassword-error' : undefined}
                disabled={loading}
              />
              {getFieldError('confirmPassword') && (touched.confirmPassword || apiError) && (
                <div id="confirmPassword-error" className={styles.fieldError} role="alert">
                  {getFieldError('confirmPassword')}
                </div>
              )}
              {isFieldValid('confirmPassword') && formData.confirmPassword === formData.newPassword && (
                <div className={styles.fieldSuccess} role="status">
                  Passwords match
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
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
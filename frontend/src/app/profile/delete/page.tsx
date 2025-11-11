"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/app/contexts/AuthContext'
import { AccountServiceError, getAccountFieldError, getAccountGeneralError } from '@/services/accountService'
import styles from '../shared.module.css'

interface FormData {
  password: string
  confirmationText: string
}

interface ValidationErrors {
  password?: string
  confirmationText?: string
  general?: string
}

const REQUIRED_CONFIRMATION_TEXT = 'DELETE_MY_ACCOUNT'

export default function DeleteAccountPage() {
  const { user, isLoggedIn, deleteAccount } = useAuth()
  const router = useRouter()
  
  const [formData, setFormData] = useState<FormData>({
    password: '',
    confirmationText: ''
  })
  
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState({
    password: false,
    confirmationText: false
  })
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<AccountServiceError | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/login')
    }
  }, [isLoggedIn, router])

  // Merge client-side validation errors with API errors
  const getFieldError = (field: keyof FormData): string | undefined => {
    if (errors[field]) return errors[field]
    if (apiError) {
      const apiFieldError = getAccountFieldError(apiError, field)
      if (apiFieldError) return apiFieldError
    }
    return undefined
  }

  const getGeneralError = (): string | undefined => {
    if (errors.general) return errors.general
    if (apiError) {
      const apiGeneralError = getAccountGeneralError(apiError)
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
      case 'password':
        if (!value.trim()) return 'Password is required to delete your account'
        return undefined

      case 'confirmationText':
        if (!value.trim()) return 'Confirmation text is required'
        if (value !== REQUIRED_CONFIRMATION_TEXT) {
          return `Please type "${REQUIRED_CONFIRMATION_TEXT}" exactly`
        }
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
      password: true,
      confirmationText: true
    })

    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    setApiError(null)

    try {
      await deleteAccount(formData.password)
      // Redirect is handled by auth context after successful deletion
      router.replace('/')
    } catch (error) {
      setApiError(error as AccountServiceError)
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

  const isConfirmationValid = formData.confirmationText === REQUIRED_CONFIRMATION_TEXT

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Delete Account</h1>
          <p className={styles.subtitle}>
            This action cannot be undone
          </p>
        </div>

        <div className={styles.formContainer}>
          {/* Warning Section */}
          <div style={{ 
            padding: 'var(--space-4)', 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid var(--color-error)', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: 'var(--space-6)' 
          }}>
            <h3 style={{ 
              color: 'var(--color-error)', 
              margin: '0 0 var(--space-3) 0',
              fontSize: 'var(--text-base)',
              fontWeight: 'var(--font-weight-semibold)'
            }}>
              What will happen:
            </h3>
            <ul style={{ 
              margin: '0', 
              paddingLeft: 'var(--space-5)', 
              color: 'var(--color-text-primary)' 
            }}>
              <li style={{ marginBottom: 'var(--space-2)' }}>Your account will be permanently deleted</li>
              <li style={{ marginBottom: 'var(--space-2)' }}>All your game history will be lost</li>
              <li style={{ marginBottom: 'var(--space-2)' }}>Your profile information will be removed</li>
              <li style={{ marginBottom: 'var(--space-2)' }}>You will be immediately logged out</li>
              <li>This action cannot be reversed</li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {getGeneralError() && (
              <div className={styles.errorMessage} role="alert">
                {getGeneralError()}
              </div>
            )}

            {/* Password Field */}
            <div className={styles.formGroup}>
              <label htmlFor="password" className={styles.label}>
                Current Password
              </label>
              <input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                className={`${styles.input} ${getFieldError('password') ? styles.inputError : ''}`}
                placeholder="Enter your current password"
                required
                aria-describedby={getFieldError('password') ? 'password-error' : undefined}
                disabled={loading}
              />
              {getFieldError('password') && (touched.password || apiError) && (
                <div id="password-error" className={styles.fieldError} role="alert">
                  {getFieldError('password')}
                </div>
              )}
              {isFieldValid('password') && (
                <div className={styles.fieldSuccess} role="status">
                  Password entered
                </div>
              )}
            </div>

            {/* Confirmation Text Field */}
            <div className={styles.formGroup}>
              <label htmlFor="confirmationText" className={styles.label}>
                Confirmation Text
              </label>
              <input
                id="confirmationText"
                type="text"
                value={formData.confirmationText}
                onChange={(e) => handleInputChange('confirmationText', e.target.value)}
                onBlur={() => handleBlur('confirmationText')}
                className={`${styles.input} ${getFieldError('confirmationText') ? styles.inputError : ''} ${isConfirmationValid ? styles.inputValid : ''}`}
                placeholder={`Type "${REQUIRED_CONFIRMATION_TEXT}" to confirm`}
                required
                aria-describedby={getFieldError('confirmationText') ? 'confirmationText-error' : 'confirmationText-hint'}
                disabled={loading}
              />
              {getFieldError('confirmationText') && (touched.confirmationText || apiError) && (
                <div id="confirmationText-error" className={styles.fieldError} role="alert">
                  {getFieldError('confirmationText')}
                </div>
              )}
              {isConfirmationValid && isFieldValid('confirmationText') && (
                <div className={styles.fieldSuccess} role="status">
                  Confirmation text correct
                </div>
              )}
              {!getFieldError('confirmationText') && !isConfirmationValid && (
                <div id="confirmationText-hint" className={styles.fieldHint}>
                  Type <code style={{ 
                    background: 'var(--color-bg-tertiary)', 
                    padding: 'var(--space-1)', 
                    borderRadius: 'var(--radius-sm)', 
                    fontFamily: 'var(--font-family-mono)',
                    color: 'var(--color-error)',
                    fontWeight: 'var(--font-weight-medium)'
                  }}>{REQUIRED_CONFIRMATION_TEXT}</code> exactly as shown
                </div>
              )}
            </div>

            <div className={styles.formActions}>
              <Link href="/profile" className={`btn btn-secondary ${styles.cancelButton}`}>
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading || !isConfirmationValid}
                className={`btn btn-danger ${styles.deleteButton}`}
              >
                {loading ? 'Deleting Account...' : 'Delete My Account'}
              </button>
            </div>
          </form>

          <div style={{ 
            padding: 'var(--space-4)', 
            background: 'rgba(239, 68, 68, 0.05)', 
            border: '1px dashed var(--color-error)', 
            borderRadius: 'var(--radius-md)', 
            textAlign: 'center',
            marginTop: 'var(--space-6)'
          }}>
            <p style={{ 
              fontSize: 'var(--text-sm)', 
              color: 'var(--color-text-primary)', 
              margin: '0',
              lineHeight: 'var(--leading-relaxed)'
            }}>
              <strong style={{ color: 'var(--color-error)' }}>Last chance:</strong> Once you click &ldquo;Delete My Account&rdquo;, your account will be permanently removed and cannot be recovered.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
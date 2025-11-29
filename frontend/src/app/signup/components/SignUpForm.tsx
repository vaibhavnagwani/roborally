"use client"

import { useState, useEffect } from 'react'
import { authService, AuthError } from '@/services/authService'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import { initializeReturnUrl, getAndClearReturnUrl, buildUrlWithReturnTo } from '@/app/services/returnUrlService'
import Link from 'next/link'
import styles from './SignUpForm.module.css'

interface SignUpFormData {
  username: string
  password: string
  confirmPassword: string
  nickname: string
}

interface ValidationErrors {
  username?: string
  password?: string
  confirmPassword?: string
  nickname?: string
  general?: string
}

interface PasswordStrength {
  score: number // 0-4
  feedback: string[]
  isValid: boolean
}

export default function SignUpForm() {
  const router = useRouter()
  const { isLoggedIn, login } = useAuth()
  const searchParams = useSearchParams()
  
  const [formData, setFormData] = useState<SignUpFormData>({
    username: '',
    password: '',
    confirmPassword: '',
    nickname: ''
  })
  
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [touched, setTouched] = useState<Record<keyof SignUpFormData, boolean>>({
    username: false,
    password: false,
    confirmPassword: false,
    nickname: false
  })
  const [loading, setLoading] = useState(false)

  // Initialize return URL from query params
  useEffect(() => {
    initializeReturnUrl(searchParams.get('returnto'))
  }, [searchParams])

  // Redirect if already authenticated
  useEffect(() => {
    if (isLoggedIn) {
      const returnUrl = getAndClearReturnUrl(searchParams.get('returnto'), '/games')
      router.replace(returnUrl)
    }
  }, [isLoggedIn, router, searchParams])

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

  // Field validation
  const validateField = (field: keyof SignUpFormData, value: string): string | undefined => {
    switch (field) {
      case 'username':
        if (!value.trim()) return 'Username is required'
        if (value.length < 3) return 'Username must be at least 3 characters'
        if (value.length > 50) return 'Username must be less than 50 characters'
        if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores'
        return undefined

      case 'password':
        if (!value) return 'Password is required'
        const strength = validatePasswordStrength(value)
        if (!strength.isValid) return 'Password does not meet requirements'
        return undefined

      case 'confirmPassword':
        if (!value) return 'Please confirm your password'
        if (value !== formData.password) return 'Passwords do not match'
        return undefined

      case 'nickname':
        if (!value.trim()) return 'Nickname is required'
        if (value.length < 2) return 'Nickname must be at least 2 characters'
        if (value.length > 60) return 'Nickname must be less than 60 characters'
        return undefined

      default:
        return undefined
    }
  }

  const handleInputChange = (field: keyof SignUpFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleBlur = (field: keyof SignUpFormData) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const error = validateField(field, formData[field])
    setErrors(prev => ({ ...prev, [field]: error }))
  }

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {}
    let isValid = true

    // Validate all fields
    Object.keys(formData).forEach(key => {
      const field = key as keyof SignUpFormData
      const error = validateField(field, formData[field])
      if (error) {
        newErrors[field] = error
        isValid = false
      }
    })

    setErrors(newErrors)
    setTouched({
      username: true,
      password: true,
      confirmPassword: true,
      nickname: true
    })

    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...registrationData } = formData
      const response = await authService.register(registrationData)
      
      // Log the user in automatically after successful registration
      login({
        token: response.token,
        user: response.user
      })
      
      // Redirect to return URL or games page
      const returnUrl = getAndClearReturnUrl(searchParams.get('returnto'), '/games')
      router.push(returnUrl)
    } catch (error) {
      const authError = error as AuthError
      
      if (authError.field) {
        setErrors(prev => ({ ...prev, [authError.field!]: authError.message }))
      } else {
        setErrors(prev => ({ ...prev, general: authError.message }))
      }
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = validatePasswordStrength(formData.password)
  const showPasswordStrength = formData.password.length > 0

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {errors.general && (
        <div className={styles.errorMessage} role="alert">
          {errors.general}
        </div>
      )}

      <div className={styles.formGroup}>
        <label htmlFor="username" className={styles.label}>
          Username
        </label>
        <input
          id="username"
          type="text"
          value={formData.username}
          onChange={(e) => handleInputChange('username', e.target.value)}
          onBlur={() => handleBlur('username')}
          className={`${styles.input} ${errors.username ? styles.inputError : ''}`}
          placeholder="Enter your username"
          required
          aria-describedby={errors.username ? 'username-error' : undefined}
          disabled={loading}
        />
        {errors.username && touched.username && (
          <div id="username-error" className={styles.fieldError} role="alert">
            {errors.username}
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="password" className={styles.label}>
          Password
        </label>
        <input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => handleInputChange('password', e.target.value)}
          onBlur={() => handleBlur('password')}
          className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
          placeholder="Enter your password"
          required
          aria-describedby={errors.password ? 'password-error' : showPasswordStrength ? 'password-strength' : undefined}
          disabled={loading}
        />
        {errors.password && touched.password && (
          <div id="password-error" className={styles.fieldError} role="alert">
            {errors.password}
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

      <div className={styles.formGroup}>
        <label htmlFor="confirmPassword" className={styles.label}>
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
          onBlur={() => handleBlur('confirmPassword')}
          className={`${styles.input} ${errors.confirmPassword ? styles.inputError : ''}`}
          placeholder="Confirm your password"
          required
          aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
          disabled={loading}
        />
        {errors.confirmPassword && touched.confirmPassword && (
          <div id="confirm-password-error" className={styles.fieldError} role="alert">
            {errors.confirmPassword}
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="nickname" className={styles.label}>
          Nickname
        </label>
        <input
          id="nickname"
          type="text"
          value={formData.nickname}
          onChange={(e) => handleInputChange('nickname', e.target.value)}
          onBlur={() => handleBlur('nickname')}
          className={`${styles.input} ${errors.nickname ? styles.inputError : ''}`}
          placeholder="Enter your display name"
          required
          aria-describedby={errors.nickname ? 'nickname-error' : undefined}
          disabled={loading}
        />
        {errors.nickname && touched.nickname && (
          <div id="nickname-error" className={styles.fieldError} role="alert">
            {errors.nickname}
          </div>
        )}
        <div className={styles.fieldHint}>
          This is the name other players will see in games
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`btn btn-primary ${styles.submitButton}`}
      >
        {loading ? 'Creating Account...' : 'Create Account'}
      </button>

      <div className={styles.loginLink}>
        Already have an account?{' '}
        <Link 
          href={buildUrlWithReturnTo('/login', searchParams.get('returnto'))}
          className={styles.link}
        >
          Sign in here
        </Link>
      </div>
    </form>
  )
}
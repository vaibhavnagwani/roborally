"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { loginUser, AuthError, getFieldError, getGeneralError } from '@/services/authService'
import { useAuth } from '../contexts/AuthContext'
import Link from 'next/link'
import styles from './page.module.css'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<AuthError | null>(null)
  const { isLoggedIn, login } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoggedIn) {
      router.replace('/dashboard')
    }
  }, [isLoggedIn, router])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !password) return
    
    setLoading(true)
    setError(null)
    
    try {
      const response = await loginUser({ username, password })
      login({
        token: response.token,
        user: response.user
      })
      router.replace('/dashboard')
    } catch (err) {
      setError(err as AuthError)
    } finally {
      setLoading(false)
    }
  }

  const usernameError = getFieldError(error, 'username')
  const passwordError = getFieldError(error, 'password')
  const generalError = getGeneralError(error)

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>RoboRally Login</h1>
          <p className={styles.subtitle}>Enter your username and password to continue.</p>
        </div>
        
        <div className={styles.formContainer}>
          {generalError && (
            <div className={styles.errorMessage}>
              {generalError}
            </div>
          )}
          
          <form onSubmit={onSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={3}
                maxLength={50}
                required
                className={`form-input ${usernameError ? 'form-input-error' : ''}`}
              />
              {usernameError && (
                <div className={styles.fieldError}>
                  {usernameError}
                </div>
              )}
            </div>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                className={`form-input ${passwordError ? 'form-input-error' : ''}`}
              />
              {passwordError && (
                <div className={styles.fieldError}>
                  {passwordError}
                </div>
              )}
            </div>
            
            <button disabled={loading || !username || !password} type="submit" className="btn btn-primary">
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
        
        <div className={styles.footer}>
          <p className={styles.footerText}>
            Don&apos;t have an account?{' '}
            <Link href="/signup" className={styles.footerLink}>
              Sign up here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}


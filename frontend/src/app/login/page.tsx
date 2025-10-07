"use client"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { loginUser, AuthError, getFieldError, getGeneralError } from '@/services/authService'
import { useAuth } from '../contexts/AuthContext'
import Link from 'next/link'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<AuthError | null>(null)
  const { isLoggedIn, login } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoggedIn) {
      router.replace('/games')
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
      router.replace('/games')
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
    <div style={{ padding: 24, maxWidth: 480, margin: '48px auto' }}>
      <h1>Login</h1>
      <p>Enter your username and password to continue.</p>
      
      {generalError && (
        <div style={{ 
          padding: 12, 
          marginBottom: 16, 
          backgroundColor: 'var(--color-error-bg, #fee)', 
          color: 'var(--color-error, #c00)', 
          border: '1px solid var(--color-error, #c00)', 
          borderRadius: 4 
        }}>
          {generalError}
        </div>
      )}
      
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            minLength={3}
            maxLength={50}
            required
            style={{ 
              width: '100%', 
              padding: 8,
              borderColor: usernameError ? 'var(--color-error, #c00)' : undefined
            }}
          />
          {usernameError && (
            <div style={{ fontSize: 14, color: 'var(--color-error, #c00)', marginTop: 4 }}>
              {usernameError}
            </div>
          )}
        </label>
        
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
            style={{ 
              width: '100%', 
              padding: 8,
              borderColor: passwordError ? 'var(--color-error, #c00)' : undefined
            }}
          />
          {passwordError && (
            <div style={{ fontSize: 14, color: 'var(--color-error, #c00)', marginTop: 4 }}>
              {passwordError}
            </div>
          )}
        </label>
        
        <button disabled={loading || !username || !password} type="submit" className="btn btn-primary">
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
      
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Don&apos;t have an account?{' '}
        <Link href="/signup" style={{ color: 'var(--color-accent-blue)', textDecoration: 'none' }}>
          Sign up here
        </Link>
      </div>
    </div>
  )
}


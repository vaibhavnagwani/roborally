"use client"
import { useState, useEffect } from 'react'
import { getUser, setUser } from '../services/auth'
import { useRouter } from 'next/navigation'
import { userService } from '@/services/userService'
import Link from 'next/link'

export default function LoginPage() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const u = getUser()
    if (u) router.replace('/games')
  }, [router])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || name.length < 2) return
    setLoading(true)
    try {
      const user = await userService.create(name)
      setUser({ userId: user.id, displayName: user.nickName })
      router.replace('/games')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 480, margin: '48px auto' }}>
      <h1>Login</h1>
      <p>Choose a display name to continue.</p>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label>
          Display name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={24}
            required
            style={{ width: '100%', padding: 8 }}
          />
        </label>
        <button disabled={loading} type="submit" className="btn btn-primary">
          {loading ? 'Creating...' : 'Continue'}
        </button>
      </form>
      
      <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: 'var(--color-text-secondary)' }}>
        Don't have an account?{' '}
        <Link href="/signup" style={{ color: 'var(--color-accent-blue)', textDecoration: 'none' }}>
          Sign up here
        </Link>
      </div>
    </div>
  )
}


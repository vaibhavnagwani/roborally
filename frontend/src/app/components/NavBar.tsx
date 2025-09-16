"use client"
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getUser, clearUser } from '../services/auth'
import { useRouter, usePathname } from 'next/navigation'

export default function NavBar() {
  const [displayName, setDisplayName] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const u = getUser()
    setDisplayName(u?.displayName ?? null)
    setUserId(u?.userId ?? null)
  }, [pathname])

  const onLogout = () => {
    clearUser()
    setDisplayName(null)
    setUserId(null)
    router.replace('/login')
  }

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 16px', borderBottom: '1px solid var(--color-border, #eee)'
    }}>
      <nav style={{ display: 'flex', gap: 12 }}>
        <Link href="/" className="btn" style={{ textDecoration: 'none' }}>Home</Link>
        <Link href="/games" className="btn" style={{ textDecoration: 'none' }}>Games</Link>
        <Link href="/games/create" className="btn" style={{ textDecoration: 'none' }}>Create</Link>
      </nav>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {displayName ? (
          <>
            <span style={{ color: '#666' }}>Signed in as <strong>{displayName}</strong>{userId ? ` (${userId.slice(0,8)}…)` : ''}</span>
            <button onClick={onLogout} className="btn btn-secondary">Logout</button>
          </>
        ) : (
          <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>Login</Link>
        )}
      </div>
    </header>
  )
}


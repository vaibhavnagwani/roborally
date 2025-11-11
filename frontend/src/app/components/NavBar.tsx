"use client"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'

export default function NavBar() {
  const { user, isLoggedIn, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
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
        {isLoggedIn && user ? (
          <>
            <span style={{ color: '#666' }}>
              Signed in as <strong>{user.nickName}</strong>
              <span style={{ fontSize: '0.85em', opacity: 0.7 }}> (@{user.username})</span>
            </span>
            <Link href="/profile" className="btn" style={{ textDecoration: 'none' }}>Profile</Link>
            <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>Login</Link>
            <Link href="/signup" className="btn btn-secondary" style={{ textDecoration: 'none' }}>Sign Up</Link>
          </>
        )}
      </div>
    </header>
  )
}


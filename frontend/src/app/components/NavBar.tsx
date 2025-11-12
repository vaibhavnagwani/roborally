"use client"
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import ProfileDropdown from './ProfileDropdown'
import styles from './NavBar.module.css'

export default function NavBar() {
  const { user, isLoggedIn, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    logout()
    router.replace('/login')
  }

  // Determine home link based on authentication status
  const homeLink = isLoggedIn ? '/dashboard' : '/'

  // Helper function to determine if a navigation link is active
  const isActive = (path: string) => {
    // Special case for Dashboard - both / and /dashboard should highlight it
    if (path === '/dashboard') {
      return pathname === '/' || pathname === '/dashboard'
    }
    // For Games, match /games and all sub-routes like /games/create
    if (path === '/games') {
      return pathname.startsWith('/games')
    }
    return pathname === path
  }

  return (
    <header className="nav-header">
      <div className="nav-section">
        {/* RoboRally Logo */}
        <Link href={homeLink} className="nav-brand">
          <span role="img" aria-label="RoboRally">🤖</span>
          <span>RoboRally</span>
        </Link>

        {/* Navigation Links - Only show for authenticated users */}
        {isLoggedIn && (
          <nav className="nav-links">
            <Link 
              href="/dashboard" 
              className={`${styles.navLink} ${isActive('/dashboard') ? styles.active : ''}`}
            >
              Dashboard
            </Link>
            <Link 
              href="/games" 
              className={`${styles.navLink} ${isActive('/games') ? styles.active : ''}`}
            >
              Games
            </Link>
          </nav>
        )}
      </div>

      <div className="nav-actions">
        {isLoggedIn && user ? (
          <ProfileDropdown user={user} onLogout={handleLogout} />
        ) : (
          <>
            <Link href="/login" className="btn btn-primary">Login</Link>
            <Link href="/signup" className="btn btn-secondary">Sign Up</Link>
          </>
        )}
      </div>
    </header>
  )
}


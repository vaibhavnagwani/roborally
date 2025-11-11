"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/app/contexts/AuthContext'
import { User } from '@/types/api'
import styles from './shared.module.css'

interface ProfilePageState {
  currentUser: User | null
}

export default function ProfilePage() {
  const { user, isLoggedIn } = useAuth()
  const router = useRouter()
  
  const [state, setState] = useState<ProfilePageState>({
    currentUser: null
  })

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/login')
      return
    }
    
    // Set current user from auth context
    if (user) {
      setState(prev => ({ ...prev, currentUser: user }))
    }
  }, [isLoggedIn, user, router])

  // Show loading state while checking authentication
  if (!isLoggedIn || !state.currentUser) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.formContainer}>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <h1 className={styles.title}>Profile Settings</h1>
          <p className={styles.subtitle}>
            Manage your account information and preferences
          </p>
        </div>

        {/* Profile Information Display */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Account Information Section */}
          <div className={styles.formContainer}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h2 style={{ 
                fontSize: 'var(--text-xl)', 
                fontWeight: 'var(--font-weight-semibold)', 
                color: 'var(--color-text-primary)', 
                margin: '0' 
              }}>
                Account Information
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ 
                  fontSize: 'var(--text-sm)', 
                  fontWeight: 'var(--font-weight-medium)', 
                  color: 'var(--color-text-primary)' 
                }}>
                  Username
                </label>
                <div style={{ 
                  fontSize: 'var(--text-base)', 
                  color: 'var(--color-text-primary)', 
                  padding: 'var(--space-3) var(--space-4)', 
                  background: 'var(--color-bg-secondary)', 
                  border: '1px solid var(--color-border)', 
                  borderRadius: 'var(--radius-md)', 
                  fontFamily: 'var(--font-family-mono)' 
                }}>
                  {state.currentUser.username}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  Username cannot be changed
                </div>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ 
                  fontSize: 'var(--text-sm)', 
                  fontWeight: 'var(--font-weight-medium)', 
                  color: 'var(--color-text-primary)' 
                }}>
                  Display Name
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ 
                    fontSize: 'var(--text-base)', 
                    color: 'var(--color-text-primary)', 
                    padding: 'var(--space-3) var(--space-4)', 
                    background: 'var(--color-bg-secondary)', 
                    border: '1px solid var(--color-border)', 
                    borderRadius: 'var(--radius-md)', 
                    fontFamily: 'var(--font-family-mono)',
                    flex: '1'
                  }}>
                    {state.currentUser.nickName}
                  </div>
                  <Link
                    href="/profile/edit-display-name"
                    className="btn btn-secondary"
                    style={{ padding: 'var(--space-3) var(--space-3)', fontSize: 'var(--text-xs)', whiteSpace: 'nowrap', minWidth: 'auto', height: '50px' }}
                  >
                    Change Display Name
                  </Link>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  This is how other players see you in games
                </div>
              </div>
            </div>
          </div>

          {/* Security Section */}
          <div className={styles.formContainer}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h2 style={{ 
                fontSize: 'var(--text-xl)', 
                fontWeight: 'var(--font-weight-semibold)', 
                color: 'var(--color-text-primary)', 
                margin: '0' 
              }}>
                Security
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <label style={{ 
                  fontSize: 'var(--text-sm)', 
                  fontWeight: 'var(--font-weight-medium)', 
                  color: 'var(--color-text-primary)' 
                }}>
                  Password
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ 
                    fontSize: 'var(--text-base)', 
                    color: 'var(--color-text-primary)', 
                    padding: 'var(--space-3) var(--space-4)', 
                    background: 'var(--color-bg-secondary)', 
                    border: '1px solid var(--color-border)', 
                    borderRadius: 'var(--radius-md)', 
                    fontFamily: 'var(--font-family-mono)',
                    flex: '1'
                  }}>
                    ••••••••
                  </div>
                  <Link
                    href="/profile/edit-password"
                    className="btn btn-secondary"
                    style={{ padding: 'var(--space-3) var(--space-3)', fontSize: 'var(--text-xs)', whiteSpace: 'nowrap', minWidth: 'auto', height: '50px' }}
                  >
                    Change Password
                  </Link>
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  Keep your account secure with a strong password
                </div>
              </div>
            </div>
          </div>
          
          {/* Danger Zone */}
          <div style={{ 
            background: 'var(--color-bg-card)', 
            border: '2px solid var(--color-error)', 
            borderRadius: 'var(--radius-xl)', 
            padding: 'var(--space-6)', 
            boxShadow: 'var(--shadow-card)', 
            transition: 'all var(--transition-base)' 
          }}>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h3 style={{ 
                fontSize: 'var(--text-xl)', 
                fontWeight: 'var(--font-weight-semibold)', 
                color: 'var(--color-error)', 
                margin: '0' 
              }}>
                Danger Zone
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <p style={{ 
                fontSize: 'var(--text-sm)', 
                color: 'var(--color-text-secondary)', 
                margin: '0', 
                lineHeight: 'var(--leading-relaxed)' 
              }}>
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <Link
                href="/profile/delete"
                className="btn btn-danger"
                style={{ padding: 'var(--space-3) var(--space-4)', fontSize: 'var(--text-sm)', fontWeight: 'var(--font-weight-medium)' }}
              >
                Delete Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
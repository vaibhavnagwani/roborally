"use client"

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { User } from '@/types/api'
import styles from './ProfileDropdown.module.css'

interface ProfileDropdownProps {
  user: User
  onLogout: () => void
}

export default function ProfileDropdown({ user, onLogout }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setIsOpen(!isOpen)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Close dropdown on Escape key
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey)
    }

    return () => {
      document.removeEventListener('keydown', handleEscapeKey)
    }
  }, [isOpen])

  // Close dropdown when clicking a menu item
  const handleMenuItemClick = () => {
    setIsOpen(false)
  }

  return (
    <div className={styles.dropdown} ref={dropdownRef}>
      <button
        className={styles.trigger}
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User menu"
      >
        {user.nickName} ▼
      </button>

      {isOpen && (
        <div className={styles.menu} role="menu">
          <Link
            href="/profile"
            className={styles.menuItem}
            onClick={handleMenuItemClick}
            role="menuitem"
          >
            View Profile
          </Link>
          <Link
            href="/profile/edit-display-name"
            className={styles.menuItem}
            onClick={handleMenuItemClick}
            role="menuitem"
          >
            Edit Display Name
          </Link>
          <Link
            href="/profile/edit-password"
            className={styles.menuItem}
            onClick={handleMenuItemClick}
            role="menuitem"
          >
            Change Password
          </Link>
          <hr className={styles.divider} />
          <button
            className={styles.menuItem}
            onClick={() => {
              handleMenuItemClick()
              onLogout()
            }}
            role="menuitem"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import styles from './NotificationToast.module.css'

interface NotificationToastProps {
  message: string | null
  duration?: number
  onClose: () => void
  type?: 'info' | 'success' | 'error' | 'warning'
}

export default function NotificationToast({
  message,
  duration = 3000,
  onClose,
  type = 'info'
}: NotificationToastProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (message) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onClose, 300) // Wait for fade out animation
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [message, duration, onClose])

  if (!message && !isVisible) return null

  return (
    <div className={`${styles.toast} ${isVisible ? styles.visible : ''} ${styles[type]}`}>
      <div className={styles.content}>
        {message}
      </div>
    </div>
  )
}

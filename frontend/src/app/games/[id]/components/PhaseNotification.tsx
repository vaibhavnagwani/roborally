"use client"

import { useEffect, useState } from "react"

interface PhaseNotificationProps {
  message: string | null
  autoHideDuration?: number
}

export default function PhaseNotification({ 
  message, 
  autoHideDuration = 5000 
}: PhaseNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (message) {
      setIsVisible(true)
      
      const timer = setTimeout(() => {
        setIsVisible(false)
      }, autoHideDuration)

      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
    }
  }, [message, autoHideDuration])

  if (!isVisible || !message) {
    return null
  }

  return (
    <div className="notification notification-center notification-phase">
      {message}
    </div>
  )
}

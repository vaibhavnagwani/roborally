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
    <div
      style={{
        position: "fixed",
        top: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
        padding: "1rem 2rem",
        borderRadius: "8px",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        fontSize: "1.25rem",
        fontWeight: 600,
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
        animation: "slideDown 0.3s ease-out",
      }}
    >
      {message}
    </div>
  )
}

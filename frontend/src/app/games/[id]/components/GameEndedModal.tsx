"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface GameEndedModalProps {
  isVisible: boolean
}

export default function GameEndedModal({ isVisible }: GameEndedModalProps) {
  const [countdown, setCountdown] = useState(15)
  const router = useRouter()

  useEffect(() => {
    if (!isVisible) return

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isVisible])

  useEffect(() => {
    if (countdown === 0 && isVisible) {
      router.push('/games')
    }
  }, [countdown, isVisible, router])

  const handleLeaveNow = () => {
    router.push('/games')
  }

  if (!isVisible) return null

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div className="card" style={{
        maxWidth: '400px',
        padding: 'var(--space-6)',
        textAlign: 'center'
      }}>
        <h2 style={{ 
          color: 'var(--color-error)', 
          marginBottom: 'var(--space-4)',
          fontSize: '1.5rem'
        }}>
          Game Ended
        </h2>
        <p style={{ 
          marginBottom: 'var(--space-4)',
          fontSize: '1.1rem'
        }}>
          This game has been ended by the host
        </p>
        <p style={{ 
          marginBottom: 'var(--space-6)',
          color: 'var(--color-text-secondary)'
        }}>
          Redirecting to games list in {countdown} seconds...
        </p>
        <button
          className="btn btn-primary"
          onClick={handleLeaveNow}
          style={{ fontWeight: 600 }}
        >
          Leave Game Now
        </button>
      </div>
    </div>
  )
}

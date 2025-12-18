"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface GameEndedModalProps {
  isVisible: boolean
  winnerName?: string | null
}

/**
 * Authors:
 * Oscar Cronvall, s252241
 */

export default function GameEndedModal({ isVisible, winnerName }: GameEndedModalProps) {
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

  const isWinner = !!winnerName

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1100,
      animation: 'fadeIn 0.5s ease-out'
    }}>
      <div className={`card ${isWinner ? 'card-metallic' : ''}`} style={{
        maxWidth: '500px',
        width: '90%',
        padding: 'var(--space-8)',
        textAlign: 'center',
        border: isWinner ? '2px solid var(--color-accent-yellow)' : '1px solid var(--color-border)',
        boxShadow: isWinner ? '0 0 40px rgba(255, 215, 0, 0.3)' : 'var(--shadow-xl)',
        animation: 'slideInUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      }}>
        {isWinner ? (
          <>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)', animation: 'pulse 2s infinite' }}>
              🏆
            </div>
            <h2 style={{
              color: 'var(--color-accent-yellow)',
              marginBottom: 'var(--space-2)',
              fontSize: '2.5rem',
              textShadow: '0 2px 4px rgba(0,0,0,0.3)'
            }}>
              VICTORY!
            </h2>
            <p style={{
              marginBottom: 'var(--space-6)',
              fontSize: '1.5rem',
              color: 'var(--color-text-primary)',
              fontWeight: 600
            }}>
              <span style={{ color: 'var(--color-accent-blue)' }}>{winnerName}</span> has won the game!
            </p>
          </>
        ) : (
          <>
            <h2 style={{
              color: 'var(--color-error)',
              marginBottom: 'var(--space-4)',
              fontSize: '2rem'
            }}>
              Game Ended
            </h2>
            <p style={{
              marginBottom: 'var(--space-6)',
              fontSize: '1.2rem',
              color: 'var(--color-text-secondary)'
            }}>
              This game has been ended by the host.
            </p>
          </>
        )}

        <div style={{
          marginTop: 'var(--space-8)',
          padding: 'var(--space-4)',
          background: 'rgba(0,0,0,0.2)',
          borderRadius: 'var(--radius-lg)'
        }}>
          <p style={{
            marginBottom: 'var(--space-4)',
            color: 'var(--color-text-muted)',
            fontSize: 'var(--text-sm)'
          }}>
            Redirecting to lobby in {countdown}s...
          </p>
          <button
            className={`btn ${isWinner ? 'btn-primary btn-glow' : 'btn-secondary'}`}
            onClick={handleLeaveNow}
            style={{
              fontWeight: 600,
              width: '100%',
              padding: 'var(--space-3)'
            }}
          >
            Return to Lobby
          </button>
        </div>
      </div>
    </div>
  )
}

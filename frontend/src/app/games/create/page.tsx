"use client"
import { useState, useEffect } from 'react'
import { gameService } from '@/services/gameService'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/contexts/AuthContext'
import type { BoardType } from '@/types/api'
import styles from './page.module.css'

export default function CreateGamePage() {
  const { user, isLoggedIn, isLoading } = useAuth()
  const router = useRouter()
  const [name, setName] = useState('New Game')
  const [boardType, setBoardType] = useState<BoardType>('RISKY_CROSSING')
  const [players, setPlayers] = useState(4)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/login')
    }
  }, [isLoggedIn, isLoading, router])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)
    try {
      const response = await gameService.create({ userId: user.id, name, boardType, numberOfPlayers: players })
      // Navigate directly to the created game
      router.push(`/games/${response.id}`)
    } finally { setLoading(false) }
  }

  if (isLoading || !user) {
    return (
      <div className={styles.container}>
        <div className="text-center padding-large">Loading...</div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Game</h1>
          <p className={styles.subtitle}>
            Set up a new RoboRally game and invite your friends to join!
          </p>
        </div>
        
        <div className={styles.formContainer}>
          <form onSubmit={onSubmit} className={styles.form}>
            <label className={styles.formGroup}>
              Name
              <input 
                value={name} 
                onChange={e=>setName(e.target.value)} 
                required 
                className="form-input"
              />
            </label>
            <label className={styles.formGroup}>
              Board Type
              <select 
                value={boardType} 
                onChange={e=>setBoardType(e.target.value as BoardType)} 
                className="form-input"
              >
                <option value="HIGH_OCTANE">High Octane</option>
                <option value="RISKY_CROSSING">Risky Crossing</option>
                <option value="SPRINT_CRAMP">Sprint Cramp</option>
              </select>
            </label>
            <label className={styles.formGroup}>
              Max Players
              <input 
                type="number" 
                value={players} 
                onChange={e=>setPlayers(parseInt(e.target.value||'0',10))} 
                min={2} 
                max={6} 
                className="form-input"
              />
            </label>
            <button disabled={loading} type="submit" className="btn btn-primary">
              {loading ? 'Creating…' : 'Create'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}


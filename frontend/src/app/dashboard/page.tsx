"use client"

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'
import { gameService } from '@/services/gameService'
import GameList from '../components/GameList'
import type { Game } from '@/types/api'
import styles from './page.module.css'

export default function DashboardPage() {
  const { user, isLoggedIn, isLoading } = useAuth()
  const router = useRouter()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/login')
    }
  }, [isLoggedIn, isLoading, router])

  const loadGames = useCallback(async () => {
    if (!user) return
    
    try {
      setLoading(true)
      setError(null)
      const allGames = await gameService.list()
      
      // Filter games where current user is a player
      const userGames = allGames.filter(game => {
        const playerIds = Object.values(game.colourUsers ?? {})
          .filter(u => u !== null)
          .map(u => u!.id)
        return playerIds.includes(user.id)
      })

      // Sort: in-progress games first, then by status priority
      const sortedGames = userGames.sort((a, b) => {
        const statusPriority: Record<string, number> = { 
          LOBBY: 0, 
          IN_PROGRESS: 1, 
          FINISHED: 2 
        }
        const aPriority = statusPriority[a.status || ''] ?? 3
        const bPriority = statusPriority[b.status || ''] ?? 3
        return aPriority - bPriority
      })

      // Show top 5 recent games
      setGames(sortedGames.slice(0, 5))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load games')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (isLoggedIn && user) {
      loadGames()
    }
  }, [isLoggedIn, user, loadGames])

  if (isLoading || !user) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Welcome, {user.nickName}!</h1>
        <Link href="/games/create" className="btn btn-primary">Create Game</Link>
      </div>

      <div className={styles.gamesSection}>
        <h2>Your Recent Games</h2>
        
        {loading && (
          <div className={styles.loading}>Loading games...</div>
        )}

        {error && (
          <div className={styles.error}>{error}</div>
        )}

        {!loading && !error && games.length === 0 && (
          <div className={styles.emptyState}>
            <p>You haven&apos;t joined any games yet.</p>
            <p>Create a new game or browse available games to get started!</p>
          </div>
        )}

        {!loading && !error && games.length > 0 && (
          <GameList 
            games={games} 
            currentUser={user}
          />
        )}
      </div>

      <div className={styles.footer}>
        <Link href="/games" className={styles.viewAllLink}>
          View All Games →
        </Link>
      </div>
    </div>
  )
}

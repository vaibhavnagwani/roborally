"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import type { Game, JoinGameInput } from '@/types/api'
import { gameService } from '@/services/gameService'
import { wsClient } from '../services/websocket/wsClient'
import GameList from '../components/GameList'
import Pagination from '../components/Pagination'
import styles from './page.module.css'

// Narrower helper for WebSocket payloads used on this page
function hasStatusPayload(p: unknown): p is { status: string } {
  return typeof p === 'object' && p !== null && typeof (p as Record<string, unknown>).status === 'string'
}

const ITEMS_PER_PAGE = 10

export default function AllGamesPage() {
  const { user, isLoggedIn, isLoading } = useAuth()
  const router = useRouter()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [remainingColours, setRemainingColours] = useState<Record<string, string[]>>({})
  const [showJoinableOnly, setShowJoinableOnly] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.push('/login')
    }
  }, [isLoggedIn, isLoading, router])

  useEffect(() => {
    if (!isLoggedIn || !user) return

    let active = true
    const load = async () => {
      try {
        const data = await gameService.list()
        if (active) setGames(data)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [isLoggedIn, user])

  useEffect(() => {
    if (!games.length) return
    games.forEach(async (g) => {
      const colours = await gameService.listColours({ gameId: g.id })
      console.log(`🎨 Remaining colours for game ${g.id}:`, colours)
      setRemainingColours(prev => ({ ...prev, [g.id]: colours }))
    })
  }, [games])

  // WebSocket connexion (once)
  useEffect(() => {
    wsClient.connect()

    return () => {
      wsClient.disconnect()
    }
  }, [])

  useEffect(() => {
    const unsubscribeCallbacks: (() => void)[] = []

    // Subscribe to each game individually for status changes
    if (games.length > 0) {
      games.forEach(game => {
        const unsubscribeGame = wsClient.subscribeToGame(game.id, (event) => {
          console.log(`📡 Game Event for ${game.id}:`, event)

          if (event.type === 'GAME_STATUS_CHANGED' && hasStatusPayload(event.payload)) {
            console.log('🎮 Game Status Changed:', {
              gameId: event.gameId,
              status: event.payload.status,
            })
          }
        })
        unsubscribeCallbacks.push(unsubscribeGame)
      })
    }

    return () => {
      unsubscribeCallbacks.forEach(unsubscribe => unsubscribe())
    }
  }, [games])

  async function joinGame(gameId: string) {
    if (!user) return

    const coloursLeft = remainingColours[gameId] ?? []
    if (coloursLeft.length === 0) {
      alert('Game is full')
      return
    }

    const randomColour = coloursLeft[Math.floor(Math.random() * coloursLeft.length)]
    const input: JoinGameInput = {
      userId: user.id,
      gameId,
      colour: randomColour
    }

    try {
      const res = await gameService.join(input)
      if (res.status !== 200) {
        alert(`Failed to join game: ${res.message || 'unknown error'}`)
        return
      }
      router.push(`/games/${gameId}`)
    } catch (e) {
      console.error('Join failed', e)
      alert('Failed to join game')
    }
  }

  // Client-side filtering
  const filteredGames = games.filter(game => {
    if (!showJoinableOnly) return true
    return game.status === 'LOBBY' || game.status === 'IN_PROGRESS'
  })

  // Client-side pagination
  const totalPages = Math.ceil(filteredGames.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedGames = filteredGames.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [showJoinableOnly])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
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
      <div className={styles.header}>
        <h1>All Games</h1>
        <Link href="/games/create" className="btn btn-primary">Create Game</Link>
      </div>

      <div className={styles.filterContainer}>
        <label className={styles.filterLabel}>
          <input
            type="checkbox"
            checked={showJoinableOnly}
            onChange={(e) => setShowJoinableOnly(e.target.checked)}
            className={styles.filterCheckbox}
          />
          <span>Joinable Only</span>
        </label>
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : filteredGames.length === 0 ? (
        <p className={styles.emptyMessage}>
          {showJoinableOnly ? 'No joinable games available' : 'No games yet. Create one.'}
        </p>
      ) : (
        <>
          <GameList
            games={paginatedGames}
            currentUser={user}
            onJoinGame={joinGame}
          />
          
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  )
}

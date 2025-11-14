"use client"
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '../contexts/AuthContext'
import type { Game, JoinGameInput } from '@/types/api'
import { gameService } from '@/services/gameService'
import { wsClient } from '../services/websocket/wsClient'
import { useGlobalGames } from '../hooks'
import type { GameListEvent } from '../services/websocket/wsTypes'
import GameList from '../components/GameList'
import Pagination from '../components/Pagination'
import styles from './page.module.css'

const ITEMS_PER_PAGE = 10

export default function AllGamesPage() {
  const { user, isLoggedIn, isLoading } = useAuth()
  const router = useRouter()
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [remainingColours, setRemainingColours] = useState<Record<string, string[]>>({})
  const [showJoinableOnly, setShowJoinableOnly] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [recentlyUpdatedGameIds, setRecentlyUpdatedGameIds] = useState<Set<string>>(new Set())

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
      setRemainingColours(prev => ({ ...prev, [g.id]: colours }))
    })
  }, [games])

  // WebSocket connection (once)
  useEffect(() => {
    wsClient.connect()

    return () => {
      wsClient.disconnect()
    }
  }, [])

  // Helper function to mark a game as recently updated
  const markGameAsUpdated = useCallback((gameId: string) => {
    setRecentlyUpdatedGameIds(prev => new Set(prev).add(gameId))
    
    // Remove the highlight after quick pling animation
    setTimeout(() => {
      setRecentlyUpdatedGameIds(prev => {
        const next = new Set(prev)
        next.delete(gameId)
        return next
      })
    }, 1200)
  }, [])

  // Handle global game list events using the hook
  const handleGlobalGameEvent = useCallback((event: GameListEvent) => {
    console.log('📡 Global Game Event:', event)

    switch (event.type) {
      case 'GAME_CREATED':
        // Add new game to state
        if (event.payload?.gameId) {
          const gameId = event.payload.gameId
          setGames(prevGames => {
            // Check if game already exists to avoid duplicates
            const exists = prevGames.some(g => g.id === gameId)
            if (exists) return prevGames

            // Create new game object from event payload
            const newGame: Game = {
              id: gameId,
              name: event.payload.gameName || 'Unnamed Game',
              numberOfPlayers: event.payload.maxPlayers || 4,
              status: 'LOBBY',
              colourUsers: {},
              board: null,
              startedAt: null,
              rounds: []
            }
            
            // Mark as recently updated for visual feedback
            markGameAsUpdated(gameId)
            
            return [...prevGames, newGame]
          })
        }
        break

      case 'GAME_DELETED':
        // Remove game from state
        if (event.payload?.gameId) {
          setGames(prevGames => prevGames.filter(g => g.id !== event.payload.gameId))
        }
        break

      case 'PLAYER_JOINED':
        // Update player count and names for the game
        if (event.payload?.gameId) {
          const gameId = event.payload.gameId
          setGames(prevGames => prevGames.map(game => {
            if (game.id === gameId) {
              // Update colourUsers with the new player
              const updatedColourUsers = { ...game.colourUsers }
              if (event.payload.colour && event.payload.userId && event.payload.username) {
                updatedColourUsers[event.payload.colour] = {
                  id: event.payload.userId,
                  username: event.payload.username,
                  nickName: event.payload.username
                }
              }

              return {
                ...game,
                colourUsers: updatedColourUsers
              }
            }
            return game
          }))
          
          // Mark as recently updated for visual feedback
          markGameAsUpdated(gameId)
        }
        break

      case 'GAME_STATUS_CHANGED':
        // Update game status
        if (event.payload?.gameId && event.payload?.status) {
          const gameId = event.payload.gameId
          setGames(prevGames => prevGames.map(game => {
            if (game.id === gameId) {
              return {
                ...game,
                status: event.payload.status
              }
            }
            return game
          }))
          
          // Mark as recently updated for visual feedback
          markGameAsUpdated(gameId)
        }
        break

      default:
        console.log('Unhandled global game event type:', event.type)
    }
  }, [markGameAsUpdated])

  // Subscribe to global game events
  useGlobalGames(handleGlobalGameEvent)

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
            recentlyUpdatedGameIds={recentlyUpdatedGameIds}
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

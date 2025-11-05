"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getUser } from '../services/auth'
import type { User } from '@/types/api'
import { useRouter } from 'next/navigation'
import type { Game, JoinGameInput } from '@/types/api'
import { gameService } from '@/services/gameService'
import { wsClient } from '../services/websocket/wsClient'

// Narrower helper for WebSocket payloads used on this page
function hasStatusPayload(p: unknown): p is { status: string } {
  return typeof p === 'object' && p !== null && typeof (p as Record<string, unknown>).status === 'string'
}

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [remainingColours, setRemainingColours] = useState<Record<string, string[]>>({})

  useEffect(() => {
    setUser(getUser())
  }, [])

  const isPlayer = (g: Game, u: User) => {
    const players = g.board?.elements ?? []
    return players.some(p => p.userId === u.id)
  }

  useEffect(() => {
    if (user === undefined) return // still determining
    if (!user) { router.replace('/login'); return }
  
    let active = true
    const load = async () => {
      try {
        const data = await gameService.list()
        console.log("Data: ", data)
  
        if (!active) return
  
        if (Array.isArray(data)) {
          setGames(data)
        } else if (Array.isArray((data as any)?.games)) {
          setGames((data as any).games)
        } else {
          console.warn("Unexpected data response:", data)
          setGames([])
        }
  
      } catch (err) {
        console.error("Loading games error:", err)
        if (active) setGames([])
      } finally {
        if (active) setLoading(false)
      }
    }
  
    load()
    return () => { active = false }
  }, [router, user])

  useEffect(() => {
    if (!games.length) return
    games.forEach(async (g) => {
      const colours = await gameService.listColours({ gameId: g.id })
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
    const coloursLeft = remainingColours[gameId] ?? []
    if (coloursLeft.length === 0) {
      alert('Game is full')
      return
    }

    const randomColour = coloursLeft[Math.floor(Math.random() * coloursLeft.length)]
    const input: JoinGameInput = {
      userId: user!.id,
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

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '24px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Games</h1>
        <Link href="/games/create" className="btn btn-primary">Create Game</Link>
      </div>
      <div style={{ marginTop: 8, color: '#666' }}>
        {user && (<span>Welcome, <strong>{user.nickName}</strong> — {user.id.slice(0, 8)}…</span>)}
      </div>
      {loading ? <p>Loading…</p> : (
        <table style={{ width: '100%', marginTop: 16, borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 8 }}>ID</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Status</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Players</th>
              <th style={{ textAlign: 'left', padding: 8 }}>Board</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {games.map((g) => {
              const id = g.id
              const b = g.board ?? undefined
              const coloursLeft = remainingColours[id] ?? []
              const nbPlayers = Array.isArray(b?.players) ? b!.players!.length : (g.numberOfPlayers ?? 0)
              const joined = nbPlayers - coloursLeft.length
              const boardName = b?.boardName ?? '-'
              const isFull = coloursLeft.length === 0
              const ended = g.status === 'FINISHED'


              // If the game is ended, don't show it
              if (ended) {
                return null
              }

              return (
                <tr key={id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: 8, fontFamily: 'monospace' }}>{id}</td>
                  <td style={{ padding: 8 }}>{g.status || '-'}</td>
                  <td style={{ padding: 8 }}>
                    {nbPlayers > 0 ? `${joined}/${nbPlayers}` : '-'}
                  </td>
                  <td style={{ padding: 8 }}>{boardName}</td>
                  <td style={{ padding: 8 }}>
                    {user && isPlayer(g, user) ? (
                      <Link href={`/games/${id}`}>
                        <button className="btn btn-secondary">Open</button>
                      </Link>
                    ) : (g.status === 'LOBBY' &&
                      <button
                        className="btn btn-primary"
                        disabled={isFull}
                        onClick={async () => { joinGame(id) }}
                      >
                        {isFull ? 'Full' : 'Join'}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {!games.length && !loading && (
              <tr><td colSpan={5} style={{ padding: 12, color: '#666' }}>No games yet. Create one.</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}

"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getUser } from '../services/auth'
import type { UserSession } from '../services/auth'
import { useRouter } from 'next/navigation'
import type { Game } from '@/types/api'
import { gameService } from '@/services/gameService'

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  // user: undefined => not yet resolved (avoids SSR/client hydration diff), null => no session
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)

  // Resolve user only on client after mount
  useEffect(() => {
    setUser(getUser())
  }, [])

  // Load games / redirect once user known
  useEffect(() => {
    if (user === undefined) return // still determining
    if (!user) { router.replace('/login'); return }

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
    const id = setInterval(load, 5000)
    return () => { active = false; clearInterval(id) }
  }, [router, user])

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '24px auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Games</h1>
        <Link href="/games/create" className="btn btn-primary">Create Game</Link>
      </div>
      <div style={{ marginTop: 8, color: '#666' }}>
        {user && (<span>Welcome, <strong>{user.displayName}</strong> — {user.userId.slice(0,8)}…</span>)}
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
              const players = Array.isArray(b?.players) ? b!.players!.length : (g.numberOfPlayers ?? '-')
              const boardName = b?.boardName ?? '-'
              return (
                <tr key={id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: 8, fontFamily: 'monospace' }}>{id}</td>
                  <td style={{ padding: 8 }}>{g.status || '-'}</td>
                  <td style={{ padding: 8 }}>{players}</td>
                  <td style={{ padding: 8 }}>{boardName}</td>
                  <td style={{ padding: 8 }}>
                    <Link href={`/games/${id}`}>
                      <button className="btn btn-secondary">Open</button>
                    </Link>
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

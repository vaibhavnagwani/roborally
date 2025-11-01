"use client"
import { useState } from 'react'
import { gameService } from '@/services/gameService'
import { getUser } from '../../services/auth'
import { useRouter } from 'next/navigation'
import type { BoardType } from '@/types/api'

export default function CreateGamePage() {
  const user = getUser()
  const router = useRouter()
  const [name, setName] = useState('New Game')
  const [boardType, setBoardType] = useState<BoardType>('RISKY_CROSSING')
  const [players, setPlayers] = useState(4)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) { router.replace('/login'); return }
    setLoading(true)
    try {
      await gameService.create({ userId: user.id, name, boardType, numberOfPlayers: players })
      router.replace('/games')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ padding: 24, maxWidth: 640, margin: '24px auto' }}>
      <h1>Create Game</h1>
      {!user && <p style={{ color: '#c00' }}>You must login first.</p>}
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <label> Name
          <input value={name} onChange={e=>setName(e.target.value)} required style={{ width: '100%', padding: 8 }} />
        </label>
        <label> Board Type
          <select value={boardType} onChange={e=>setBoardType(e.target.value as BoardType)} style={{ width: '100%', padding: 8 }}>
            <option value="HIGH_OCTANE">High Octane</option>
            <option value="RISKY_CROSSING">Risky Crossing</option>
            <option value="SPRINT_CRAMP">Sprint Cramp</option>
          </select>
        </label>
        <label> Max Players
          <input type="number" value={players} onChange={e=>setPlayers(parseInt(e.target.value||'0',10))} min={2} max={6} style={{ width: '100%', padding: 8 }} />
        </label>
        <button disabled={loading || !user} type="submit" className="btn btn-primary">{loading ? 'Creating…' : 'Create'}</button>
      </form>
    </div>
  )
}


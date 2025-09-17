"use client"
import { useState } from 'react'
import { gameService } from '@/services/gameService'
import { getUser } from '../../services/auth'
import { useRouter } from 'next/navigation'

export default function CreateGamePage() {
  const user = getUser()
  const router = useRouter()
  const [name, setName] = useState('New Game')
  const [width, setWidth] = useState(10)
  const [height, setHeight] = useState(10)
  const [players, setPlayers] = useState(4)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) { router.replace('/login'); return }
    setLoading(true)
    try {
      await gameService.create({ userId: user.userId, name, width, height, numberOfPlayers: players })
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
        <div style={{ display: 'flex', gap: 12 }}>
          <label style={{ flex: 1 }}> Width
            <input type="number" value={width} onChange={e=>setWidth(parseInt(e.target.value||'0',10))} min={5} max={30} style={{ width: '100%', padding: 8 }} />
          </label>
          <label style={{ flex: 1 }}> Height
            <input type="number" value={height} onChange={e=>setHeight(parseInt(e.target.value||'0',10))} min={5} max={30} style={{ width: '100%', padding: 8 }} />
          </label>
        </div>
        <label> Max Players
          <input type="number" value={players} onChange={e=>setPlayers(parseInt(e.target.value||'0',10))} min={2} max={6} style={{ width: '100%', padding: 8 }} />
        </label>
        <button disabled={loading || !user} type="submit" className="btn btn-primary">{loading ? 'Creating…' : 'Create'}</button>
      </form>
    </div>
  )
}


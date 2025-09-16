import { NextResponse } from 'next/server'

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'

export async function GET() {
  try {
    const res = await fetch(`${BACKEND_BASE}/api/game/getAllGames`, { cache: 'no-store' })
    if (res.ok) {
      const data = await res.json()
      return NextResponse.json(data)
    }
  } catch (_) {}
  // Mock fallback
  const mock = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      status: 'LOBBY',
      numberOfPlayers: 4,
      board: { boardName: 'mock-board', width: 10, height: 10, players: [] },
    },
  ]
  return NextResponse.json(mock)
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  try {
    const res = await fetch(`${BACKEND_BASE}/api/game`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      const game = await res.json()
      return NextResponse.json(game)
    }
  } catch (_) {}
  // Mock fallback: echo back a plausible game
  const game = {
    id: crypto.randomUUID(),
    status: 'LOBBY',
    numberOfPlayers: body?.numberOfPlayers ?? 4,
    board: { boardName: body?.name || 'mock', width: body?.width ?? 10, height: body?.height ?? 10, players: [] },
  }
  return NextResponse.json(game, { status: 201 })
}


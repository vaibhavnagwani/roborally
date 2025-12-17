import { NextResponse } from 'next/server'
import type { StartRoundResponse } from '@/types/api'
import { randomUUID } from 'crypto'

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'

/*
  Author: Nathan Ferreira, s243231
*/

const MOCK_RESPONSE: StartRoundResponse = {
  id: randomUUID(),
  phase: 'LOBBY',
  roundNumber: 1,
  startedAt: new Date().toISOString(),
  active: true,
  movements: [],
  playerMats: [],
}

export async function POST(req: Request) {
  if (USE_MOCK) {
    return NextResponse.json(MOCK_RESPONSE, { headers: { 'X-Mock': 'true' } })
  }

  try {
    const { searchParams } = new URL(req.url)
    const gameId = searchParams.get('gameId')
    if (!gameId) {
      return NextResponse.json({ message: 'Missing gameId parameter' }, { status: 400 })
    }
    
    const res = await fetch(`${BACKEND_BASE}/api/game/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'gameId': gameId },
      cache: 'no-store',
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ message: 'Backend round failed', details: text }, { status: res.status })
    }

    const data = (await res.json()) as StartRoundResponse
    return NextResponse.json(data)
  } catch {
    // Fallback to mock if backend not reachable
    return NextResponse.json(MOCK_RESPONSE, { headers: { 'X-Mock': 'true' } })
  }
}
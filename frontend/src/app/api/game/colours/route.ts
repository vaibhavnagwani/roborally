import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'

/*
  Author: Nathan Ferreira, s243231
*/

export async function GET(req: Request) {
  if (USE_MOCK) {
    return NextResponse.json(['RED', 'YELLOW'], { headers: { 'X-Mock': 'true' } })
  }
  try {
    const { searchParams } = new URL(req.url)
    const gameId = searchParams.get('gameId')
    if (!gameId) {
      return NextResponse.json({ message: 'Missing gameId parameter' }, { status: 400 })
    }
    const res = await fetch(`${BACKEND_BASE}/api/game/colours`, {
      cache: 'no-store',
      headers: {
        'gameId': gameId,
      },
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ message: 'Backend colours failed', details: text }, { status: res.status })
    }
    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    // Fallback to mock list
    return NextResponse.json(['RED', 'YELLOW'], { headers: { 'X-Mock': 'true' } })
  }
}

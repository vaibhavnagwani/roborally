import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'
import { listMockGames } from '../_mockStore'

export async function GET() {
  if (USE_MOCK) {
    return NextResponse.json(listMockGames(), { headers: { 'X-Mock': 'true' } })
  }
  try {
    const res = await fetch(`${BACKEND_BASE}/api/game/getAllGames`, { cache: 'no-store' })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ message: 'Backend getAllGames failed', details: text }, { status: res.status })
    }
    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    // Fallback to mock list
    return NextResponse.json(listMockGames(), { headers: { 'X-Mock': 'true' } })
  }
}

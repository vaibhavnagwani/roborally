import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'
import { createMockGame } from './_mockStore'

export async function POST(req: Request) {
  const bodyText = await req.text().catch(() => '{}')
  const parsed = (() => { try { return JSON.parse(bodyText) } catch { return {} } })()
  if (USE_MOCK) {
    return NextResponse.json(createMockGame({
      name: parsed.name || 'Mock Game',
      userId: parsed.userId || 'mock-user',
      width: parsed.width,
      height: parsed.height,
      numberOfPlayers: parsed.numberOfPlayers,
    }), { headers: { 'X-Mock': 'true' } })
  }
  try {
    const res = await fetch(`${BACKEND_BASE}/api/game`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: bodyText,
      cache: 'no-store'
    })
    const text = await res.text().catch(() => '')
    return new NextResponse(text, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/json',
        'X-Backend-Status': String(res.status)
      }
    })
  } catch {
    // Fallback to mock if backend not reachable
    return NextResponse.json(createMockGame({
      name: parsed.name || 'Mock Game',
      userId: parsed.userId || 'mock-user',
      width: parsed.width,
      height: parsed.height,
      numberOfPlayers: parsed.numberOfPlayers,
    }), { headers: { 'X-Mock': 'true' } })
  }
}

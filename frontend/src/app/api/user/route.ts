import { NextResponse } from 'next/server'

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'

export async function POST() {
  // Try backend first
  try {
    const res = await fetch(`${BACKEND_BASE}/api/user`, { method: 'POST' })
    if (res.ok) {
      const uuid = await res.json()
      return NextResponse.json(uuid)
    }
  } catch (_) {
    // fall through to mock
  }
  // Mock fallback
  const uuid = crypto.randomUUID()
  return NextResponse.json(uuid)
}


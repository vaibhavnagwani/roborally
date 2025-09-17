import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'

function mockUser(nickName?: string) {
  const name = (nickName && nickName.trim()) || 'MockUser'
  const id = (globalThis as any).crypto?.randomUUID?.() || 'mock-user-' + Math.random().toString(36).slice(2, 10)
  return { id, nickName: name }
}

export async function POST(req: Request) {
  if (USE_MOCK) {
    const body = await req.json().catch(() => ({} as any))
    return NextResponse.json(mockUser(body?.nickName), { headers: { 'X-Mock': 'true' } })
  }
  try {
    const body = await req.json().catch(() => null)
    const res = await fetch(`${BACKEND_BASE}/api/user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
      cache: 'no-store'
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ message: 'Backend user creation failed', details: text }, { status: res.status })
    }
    const user = await res.json()
    return NextResponse.json(user)
  } catch {
    // Fallback to mock if backend is down
    const body = await req.json().catch(() => ({} as any))
    return NextResponse.json(mockUser(body?.nickName), { headers: { 'X-Mock': 'true' } })
  }
}

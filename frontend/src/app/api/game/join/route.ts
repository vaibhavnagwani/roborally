import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'

/*
  Author: Nathan Ferreira, s243231
*/

export async function POST(req: Request) {
  if (USE_MOCK) {
    return NextResponse.json({ message: 'Joined game successfully'}, { status: 200, headers: { 'X-Mock': 'true' } })
  }
  try {
    const body = await req.json();
    const res = await fetch(`${BACKEND_BASE}/api/game/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });

    const text = await res.text().catch(() => '');
    if (!res.ok) {
      return NextResponse.json({ message: 'Backend joinGame failed', details: text }, { status: res.status });
    }
    return NextResponse.json({ message: text }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ message: 'Join request failed', details: (e as Error).message }, { status: 400 });
  }
}

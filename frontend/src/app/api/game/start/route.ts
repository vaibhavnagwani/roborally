import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'
const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'

/*
  Author: Nathan Ferreira, s243231
*/

const MOCK_RESPONSE = {
  name: 'New Game',
  ownerId: randomUUID(),
  status: 'IN_PROGRESS',
  board: {
    Id: randomUUID(),
    width: 12,
    height: 6,
    boardName: 'New Game',
    elements: [
      {
        name: 'John',
        colour: 'BLUE',
        heading: 'WEST',
        id: randomUUID(),
        boardElementId: randomUUID(),
        userId: randomUUID(),
      },
    ],
    spaces: [{ x: 0, y: 0, id: 1802 }],
    positions: [
      {
        id: 602,
        space: { x: 10, y: 4, id: 1866 },
        roundNo: 1,
        time: 1,
        boardElementId: randomUUID(),
      },
    ],
    colourSlots: [],
    id: randomUUID(),
  },
  id: randomUUID(),
}

export async function POST(req: Request) {
  if (USE_MOCK) {
    return NextResponse.json(MOCK_RESPONSE, { status: 200, headers: { 'X-Mock': 'true' } })
  }

  try {
    const body = await req.json()
    const res = await fetch(`${BACKEND_BASE}/api/game/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    })

    const text = await res.text().catch(() => '')
    if (!res.ok) {
      return NextResponse.json({ message: 'Backend startGame failed', details: text }, { status: res.status })
    }

    // Parse backend JSON and forward it
    const data = text ? JSON.parse(text) : null
    return NextResponse.json(data ?? {}, { status: 200 })
  } catch (e) {
    return NextResponse.json({ message: 'Start request failed', details: (e as Error).message }, { status: 400 })
  }
}

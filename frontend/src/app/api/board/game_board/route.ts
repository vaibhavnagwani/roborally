import { NextResponse } from 'next/server'
import type { GameBoardResponse } from '@/types/api'
import { randomUUID } from 'crypto'

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'


const MOCK_RESPONSE: GameBoardResponse = {
  gameId: randomUUID(),
  boardId: randomUUID(),
  height: 6,
  width: 12,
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
  spaces: [
    { x: 0, y: 0, id: 1802 },
    { x: 0, y: 1, id: 1803 }
  ],
  positions: [
    {
      id: 602,
      space: { x: 10, y: 4, id: 1866 },
      roundNo: 1,
      time: 1,
      boardElementId: randomUUID(),
      step: 1,
    },
  ],
  phase: null,
  ownerId: randomUUID(),
  status: 'LOBBY',
  latestRoundId: randomUUID(),
}

export async function GET(req: Request) {
  if (USE_MOCK) {
    return NextResponse.json(MOCK_RESPONSE, { headers: { 'X-Mock': 'true' } })
  }

  try {
    const { searchParams } = new URL(req.url)
    const gameId = searchParams.get('gameId')
    if (!gameId) {
      return NextResponse.json({ message: 'Missing gameId parameter' }, { status: 400 })
    }

    const res = await fetch(`${BACKEND_BASE}/api/board/game_board`, {
      cache: 'no-store',
      headers: {
        'gameId': gameId,
      },
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return NextResponse.json({ message: 'Backend game_board failed', details: text }, { status: res.status })
    }

    const data = (await res.json()) as GameBoardResponse
    return NextResponse.json(data)
  } catch {
    // Fallback to mock if backend not reachable
    return NextResponse.json(MOCK_RESPONSE, { headers: { 'X-Mock': 'true' } })
  }
}
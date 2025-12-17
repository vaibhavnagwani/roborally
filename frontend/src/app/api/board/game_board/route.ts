import { NextResponse } from 'next/server'
import type { GameBoardResponse } from '@/types/api'
import { randomUUID } from 'crypto'

/*
  Author: Nathan Ferreira, s243231
*/

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:8080'
const USE_MOCK = process.env.MOCK_API === 'true'


const MOCK_RESPONSE: GameBoardResponse = {
  gameId: randomUUID(),
  boardId: randomUUID(),
  height: 6,
  width: 12,
  boardName: 'New Game',
  colourUsers: {
    "BLUE": {
      "user": {
        "username": "John",
        "id": randomUUID(),
        "nickName": "John"
      },
      "playerId": randomUUID()
    },
    "RED": null,
    "GREEN": null,
    "YELLOW": {
      "user": {
        "username": "John2",
        "id": randomUUID(),
        "nickName": "John2s"
      },
      "playerId": randomUUID()
    }
  },
  spaces: [
    { x: 0, y: 0, spaceType: 'PRIMARY', elements: [] },
    { x: 0, y: 1, spaceType: 'PRIMARY', elements: [] }
  ],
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
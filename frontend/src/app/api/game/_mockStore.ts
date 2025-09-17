import { randomUUID } from 'crypto'
import type { Game } from '@/types/api'

const games: Game[] = []

interface CreateOpts {
  name: string
  userId: string
  width?: number
  height?: number
  numberOfPlayers?: number
}

export function createMockGame(opts: CreateOpts): Game {
  const id = randomUUID()
  const width = opts.width ?? 10
  const height = opts.height ?? 10
  const game: Game = {
    id,
    status: 'NEW',
    numberOfPlayers: opts.numberOfPlayers ?? 4,
    board: {
      id: randomUUID(),
      boardName: opts.name || 'Mock Board',
      width,
      height,
      players: [],
      current: null,
    },
    startedAt: null,
    rounds: [],
  }
  games.push(game)
  return game
}

export function listMockGames(): Game[] {
  return [...games]
}


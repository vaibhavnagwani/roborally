import { http } from './http'
import type { Game, CreateGameInput, JoinGameInput } from '@/types/api'

export const gameService = {
  list: async (): Promise<Game[]> => {
    const res = await http.get<Game[]>('/api/game/getAllGames', { headers: { 'Cache-Control': 'no-cache' } })
    return res.data
  },
  create: async (input: CreateGameInput): Promise<Game> => {
    const res = await http.post<Game>('/api/game', {
      userId: input.userId,
      name: input.name,
      width: input.width ?? 10,
      height: input.height ?? 10,
      numberOfPlayers: input.numberOfPlayers ?? 4,
    })
    return res.data
    },
  start: async (input: { userId: string; gameId: string }): Promise<{ data: Game; status: number }> => {
    const res = await http.post<Game>('/api/game/start', {
      userId: input.userId,
      gameId: input.gameId,
    })
    return { data: res.data, status: res.status }
  },
  join: async (input: JoinGameInput): Promise<{ message: string; status: number }> => {
  const res = await http.post('/api/game/join', {
    userId: input.userId,
    gameId: input.gameId,
    colour: input.colour,
  })
  return { message: res.data.message, status: res.status }
  },
  listColours: async (input: { gameId: string }): Promise<string[]> => {
    const res = await http.get<string[]>('/api/game/colours', {
      headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
    })
    return res.data
  },
}

export type { Game }

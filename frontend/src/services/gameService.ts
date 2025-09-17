import { http } from './http'
import type { Game, CreateGameInput } from '@/types/api'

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
}

export type { Game }

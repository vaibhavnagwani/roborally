import { http } from './http'
import type { StartRoundResponse } from '@/types/api'

export const roundService = {
  startRound: async (gameId: string): Promise<{data: StartRoundResponse, status: number}> => {
    const res = await http.post<StartRoundResponse>('/api/round', gameId, {
      headers: { 'Content-Type': 'application/json' }
    })
    return { data: res.data, status: res.status }
  }
}

export type { StartRoundResponse }
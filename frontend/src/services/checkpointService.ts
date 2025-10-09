import { http } from './http'
import type { Checkpoint } from '@/types/api'

export const checkpointService = {
  getCheckpoints: async (): Promise<Checkpoint[]> => {
    // TODO: Replace with actual API call when checkpoint API is implemented
    // return await this.fetchCheckpointsFromAPI(gameId)
    
    // Static sample data for now
    return [
      {
        id: 'checkpoint-1',
        number: 1,
        position: [5, 2]
      },
      {
        id: 'checkpoint-2', 
        number: 2,
        position: [8, 5]
      },
      {
        id: 'checkpoint-3',
        number: 3,
        position: [12, 3]
      }
    ]
  },

  // Placeholder for future API integration
  fetchCheckpointsFromAPI: async (gameId: string): Promise<Checkpoint[]> => {
    // TODO: Implement when checkpoint API is ready
    // const res = await http.get<CheckpointResponse>(`/api/checkpoints/${gameId}`)
    // return res.data.checkpoints
    throw new Error('Checkpoint API not yet implemented')
  },

  // LocalStorage functions for checkpoint tracking
  markCheckpointVisited: (gameId: string, playerId: string, checkpointNumber: number): void => {
    const key = `game-${gameId}-checkpoints`
    const existing = localStorage.getItem(key)
    const visitedData = existing ? JSON.parse(existing) : {}
    
    if (!visitedData[playerId]) {
      visitedData[playerId] = []
    }
    
    // Only add if not already visited
    if (!visitedData[playerId].includes(checkpointNumber)) {
      visitedData[playerId].push(checkpointNumber)
      localStorage.setItem(key, JSON.stringify(visitedData))
    }
  },

  getVisitedCheckpoints: (gameId: string): Record<string, number[]> => {
    const key = `game-${gameId}-checkpoints`
    const existing = localStorage.getItem(key)
    return existing ? JSON.parse(existing) : {}
  },

  // TODO: Implement when checkpoint progress API endpoint is available
  postCheckpointProgress: async (gameId: string, playerId: string, checkpointNumber: number): Promise<void> => {
    // TODO: Replace with actual API call when checkpoint progress endpoint is implemented
    // const res = await http.post(`/api/games/${gameId}/checkpoints/${checkpointNumber}/progress`, {
    //   playerId,
    //   checkpointNumber,
    //   visitedAt: new Date().toISOString()
    // })
    // return res.data
    console.log(`TODO: Post checkpoint progress to server - Game: ${gameId}, Player: ${playerId}, Checkpoint: ${checkpointNumber}`)
  },

  // Clear checkpoint progress for a specific game
  clearCheckpointProgress: (gameId: string): void => {
    const key = `game-${gameId}-checkpoints`
    localStorage.removeItem(key)
    console.log(`Cleared checkpoint progress for game: ${gameId}`)
  }
}

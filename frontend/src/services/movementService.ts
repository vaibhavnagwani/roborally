import { http } from './http'

/*
  Author:
  Nathan Ferreira, s243231
*/

// Types for structured movement data
export interface Position {
  x: number
  y: number
}

export interface StructuredPlayerMovement {
  playerId: string
  command: string
  stepNumber: number
  heading: string
  from: Position
  to: Position
}

export const movementService = {
  /**
   * Get structured movement history for all players in a round
   * @param roundId - The ID of the round to get movements for
   * @returns Array of player movements with detailed step information
   */
  getStructuredMoves: async (roundId: string): Promise<StructuredPlayerMovement[]> => {
    const res = await http.get<StructuredPlayerMovement[]>('/api/movement/structured-moves', {
      params: { roundId }
    })
    return res.data
  }
}
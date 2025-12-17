import { http, ApiError } from './http'
import type { Game, CreateGameInput, JoinGameInput } from '@/types/api'

/**
 * Game API Service
 * Handles game-related operations with JWT authentication
 * Authors: 
 * Simon
 * Nathan Ferreira, s243231
 */
export const gameService = {
  /**
   * Get list of all games
   * Requires authentication
   * @returns Promise with array of games
   */
  list: async (): Promise<Game[]> => {
    try {
      const res = await http.get<Game[]>('/api/game/getAllGames', { 
        headers: { 'Cache-Control': 'no-cache' } 
      })
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      throw error
    }
  },

  /**
   * Create a new game
   * Requires authentication
   * @param input Game creation parameters
   * @returns Promise with created game data
   */
  create: async (input: CreateGameInput): Promise<Game> => {
    try {
      const res = await http.post<Game>('/api/game', {
        userId: input.userId,
        name: input.name,
        numberOfPlayers: input.numberOfPlayers ?? 4,
        boardType: input.boardType ?? 'RISKY_CROSSING',
      })
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 403) {
        throw new Error('You do not have permission to create games.')
      }
      throw error
    }
  },
  start: async (input: { userId: string; gameId: string }): Promise<{ data: Game; status: number }> => {
    const res = await http.post<Game>('/api/game/start', {
      userId: input.userId,
      gameId: input.gameId,
    })
    return { data: res.data, status: res.status }
  },

  /**
   * Join an existing game
   * Requires authentication
   * @param input Game join parameters
   * @returns Promise with join result
   */
  join: async (input: JoinGameInput): Promise<{ message: string; status: number }> => {
    try {
      const res = await http.post('/api/game/join', {
        userId: input.userId,
        gameId: input.gameId,
        colour: input.colour,
      })
      return { message: res.data.message, status: res.status }
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 403) {
        throw new Error('You do not have permission to join this game.')
      }
      if (apiError.status === 409) {
        throw new Error('Game is full or color is already taken.')
      }
      throw error
    }
  },

  /**
   * Get available colors for a game
   * Requires authentication
   * @param input Game ID to check colors for
   * @returns Promise with array of available colors
   */
  listColours: async (input: { gameId: string }): Promise<string[]> => {
    try {
      const res = await http.get<string[]>('/api/game/colours', {
        headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
      })
      return res.data
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 404) {
        throw new Error('Game not found.')
      }
      throw error
    }
  },

  /**
   * End a game
   * Requires authentication
   * @param input Game end parameters
   * @returns Promise with end result
   */
  end: async (input: { gameId: string; userId: string }): Promise<{ data: string; status: number }> => {
    try {
      const res = await http.post<string>(`/api/game/${input.gameId}/end/${input.userId}`)
      return { data: res.data, status: res.status }
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 403) {
        throw new Error('You do not have permission to end this game.')
      }
      if (apiError.status === 404) {
        throw new Error('Game not found.')
      }
      throw error
    }
  },

  /**
   * PRELIMIARY, there is no API for this yet for some reason...
   * Kick a player from a game
   * Requires authentication and host privileges
   * @param input Game and player IDs
   * @returns Promise with kick result
   */
  kick: async (input: { gameId: string; playerId: string }): Promise<{ data: string; status: number }> => {
    try {
      const res = await http.post<string>(`/api/game/${input.gameId}/kick/${input.playerId}`)
      return { data: res.data, status: res.status }
    } catch (error) {
      if (error instanceof Error && error.message === 'Token expired') {
        throw new Error('Authentication required. Please log in again.')
      }
      // Handle specific API errors
      const apiError = error as ApiError
      if (apiError.status === 403) {
        throw new Error('You do not have permission to kick players from this game.')
      }
      if (apiError.status === 404) {
        throw new Error('Game or player not found.')
      }
      throw error
    }
  },
}

export type { Game }

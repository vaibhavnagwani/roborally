import { useEffect, useRef } from 'react'
import { wsService } from '../services/websocket/wsService'
import type { GameListEvent, LobbyEvent, WSEvent, RoundEvent } from '../services/websocket/wsTypes'

/**
 * Hook for subscribing to global game list events
 * Automatically subscribes on mount and unsubscribes on unmount
 * 
 * @param onEvent - Callback function to handle game list events
 * 
 * @example
 * useGlobalGames((event) => {
 *   if (event.type === 'GAME_CREATED') {
 *     console.log('New game created:', event.payload.gameName)
 *   }
 * })
 */
export function useGlobalGames(onEvent: (event: GameListEvent) => void): void {
  // Use ref to store the latest callback without triggering re-subscriptions
  const callbackRef = useRef(onEvent)
  
  // Update ref when callback changes
  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])
  
  useEffect(() => {
    // Create stable callback that uses the ref
    const stableCallback = (event: GameListEvent) => {
      callbackRef.current(event)
    }
    
    // Subscribe to global games events
    const unsubscribe = wsService.subscribeToGlobalGames(stableCallback)
    
    // Cleanup on unmount
    return unsubscribe
  }, []) // Empty deps - only subscribe once
}

/**
 * Hook for subscribing to lobby events for a specific game
 * Automatically subscribes when gameId is provided and unsubscribes on unmount or gameId change
 * 
 * @param gameId - The ID of the game to subscribe to lobby events for
 * @param onEvent - Callback function to handle lobby events
 * 
 * @example
 * useLobbyEvents(gameId, (event) => {
 *   if (event.type === 'USER_JOINED_LOBBY') {
 *     console.log('Player joined:', event.payload.username)
 *   }
 * })
 */
export function useLobbyEvents(
  gameId: string | null | undefined,
  onEvent: (event: LobbyEvent) => void
): void {
  // Use ref to store the latest callback without triggering re-subscriptions
  const callbackRef = useRef(onEvent)
  
  // Update ref when callback changes
  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])
  
  useEffect(() => {
    // Don't subscribe if gameId is not provided
    if (!gameId) return
    
    // Create stable callback that uses the ref
    const stableCallback = (event: LobbyEvent) => {
      callbackRef.current(event)
    }
    
    // Subscribe to lobby events for this game
    const unsubscribe = wsService.subscribeToLobby(gameId, stableCallback)
    
    // Cleanup on unmount or gameId change
    return unsubscribe
  }, [gameId]) // Re-subscribe when gameId changes
}

/**
 * Hook for subscribing to game events for a specific game
 * Automatically subscribes when gameId is provided and unsubscribes on unmount or gameId change
 * 
 * @param gameId - The ID of the game to subscribe to events for
 * @param onEvent - Callback function to handle game events
 * 
 * @example
 * useGameEvents(gameId, (event) => {
 *   if (event.type === 'GAME_STATUS_CHANGED') {
 *     console.log('Game status changed:', event.payload)
 *   }
 * })
 */
export function useGameEvents(
  gameId: string | null | undefined,
  onEvent: (event: WSEvent) => void
): void {
  // Use ref to store the latest callback without triggering re-subscriptions
  const callbackRef = useRef(onEvent)
  
  // Update ref when callback changes
  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])
  
  useEffect(() => {
    // Don't subscribe if gameId is not provided
    if (!gameId) return
    
    // Create stable callback that uses the ref
    const stableCallback = (event: WSEvent) => {
      callbackRef.current(event)
    }
    
    // Subscribe to game events for this game
    const unsubscribe = wsService.subscribeToGame(gameId, stableCallback)
    
    // Cleanup on unmount or gameId change
    return unsubscribe
  }, [gameId]) // Re-subscribe when gameId changes
}

/**
 * Hook for subscribing to round phase events for a specific game
 * Automatically subscribes when gameId is provided and unsubscribes on unmount or gameId change
 * 
 * @param gameId - The ID of the game to subscribe to round events for
 * @param onEvent - Callback function to handle round phase events
 * 
 * @example
 * useRoundEvents(gameId, (event) => {
 *   if (event.type === 'ROUND_PHASE_CHANGED') {
 *     console.log('Round phase changed to:', event.phase)
 *   }
 * })
 */
export function useRoundEvents(
  gameId: string | null | undefined,
  onEvent: (event: RoundEvent) => void
): void {
  // Use ref to store the latest callback without triggering re-subscriptions
  const callbackRef = useRef(onEvent)
  
  // Update ref when callback changes
  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])
  
  useEffect(() => {
    // Don't subscribe if gameId is not provided
    if (!gameId) return
    
    // Create stable callback that uses the ref
    const stableCallback = (event: RoundEvent) => {
      callbackRef.current(event)
    }
    
    // Subscribe to round events for this game
    const unsubscribe = wsService.subscribeToRound(gameId, stableCallback)
    
    // Cleanup on unmount or gameId change
    return unsubscribe
  }, [gameId]) // Re-subscribe when gameId changes
}

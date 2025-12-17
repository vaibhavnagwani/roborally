import { useEffect, useRef } from 'react'
import { wsClient } from './client'
import type { GameListEvent, LobbyEvent, WSEvent, RoundEvent } from './types'
import { isLobbyEvent, isRoundEvent, isGameEvent } from './types'

/*
  Authors: 
  Nathan Ferreira, s243231
  Simon
*/

/**
 * Hook for subscribing to global game list events
 */
export function useGlobalGames(onEvent: (event: GameListEvent) => void): void {
  const callbackRef = useRef(onEvent)

  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    const stableCallback = (event: GameListEvent) => {
      callbackRef.current(event)
    }
    return wsClient.subscribeToGlobalGames(stableCallback)
  }, [])
}

/**
 * Hook for subscribing to lobby events for a specific game
 */
export function useLobbyEvents(
  gameId: string | null | undefined,
  onEvent: (event: LobbyEvent) => void
): void {
  const callbackRef = useRef(onEvent)

  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    if (!gameId) return

    const stableCallback = (event: WSEvent) => {
      // Filter for lobby events
      if (isLobbyEvent(event)) {
        callbackRef.current(event)
      }
    }

    return wsClient.subscribeToGame(gameId, stableCallback)
  }, [gameId])
}

/**
 * Hook for subscribing to game events for a specific game
 */
export function useGameEvents(
  gameId: string | null | undefined,
  onEvent: (event: WSEvent) => void
): void {
  const callbackRef = useRef(onEvent)

  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    if (!gameId) return

    const stableCallback = (event: WSEvent) => {
      // Filter for game events
      if (isGameEvent(event)) {
        callbackRef.current(event)
      }
    }

    return wsClient.subscribeToGame(gameId, stableCallback)
  }, [gameId])
}

/**
 * Hook for subscribing to round phase events for a specific game
 */
export function useRoundEvents(
  gameId: string | null | undefined,
  onEvent: (event: RoundEvent) => void
): void {
  const callbackRef = useRef(onEvent)

  useEffect(() => {
    callbackRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    if (!gameId) return

    const stableCallback = (event: WSEvent) => {
      // Filter for round events
      if (isRoundEvent(event)) {
        callbackRef.current(event)
      }
    }

    return wsClient.subscribeToGame(gameId, stableCallback)
  }, [gameId])
}

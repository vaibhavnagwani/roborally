import { Direction } from "@/types/api"

/*
  Authors: 
  Nathan Ferreira, s243231
  Simon
*/

// Base event interface that all WebSocket events extend
export interface BaseWSEvent {
  type: string
  ts: string
}

// Global game list events
export interface GameListEvent extends BaseWSEvent {
  type: 'GAME_CREATED' | 'GAME_DELETED' | 'GAME_LIST_REFRESH' | 'PLAYER_JOINED' | 'GAME_STATUS_CHANGED'
  gameId?: string
  payload: {
    gameId?: string
    gameName?: string
    maxPlayers?: number
    ownerName?: string
    boardType?: string
    userId?: string
    username?: string
    colour?: string
    currentPlayerCount?: number
    status?: string
    previousStatus?: string
  }
}

// Lobby-specific events
export interface LobbyEvent extends BaseWSEvent {
  type: 'USER_JOINED_LOBBY' | 'USER_LEFT_LOBBY'
  gameId: string
  payload: {
    userId: string
    username: string
    colour?: string
    currentPlayerCount?: number
    maxPlayers?: number
  }
}

// Game-specific events
export interface GameEvent extends BaseWSEvent {
  type:
    | 'GAME_STATUS_CHANGED'
    | 'PLAYER_JOINED'
    | 'PLAYER_LEFT'
    | 'CHECKPOINT_REACHED'
    | 'PLAYER_FINISHED_PROGRAMMING'
    | 'WINNER_SELECTED'
    | 'INTERACTIVE_CHOICE_REQUEST'
  gameId: string
  payload: unknown
}

// Round phase events
export interface RoundEvent extends BaseWSEvent {
  type: 'ROUND_PHASE_CHANGED'
  gameId: string
  payload: {
    roundId: string
    phase: string
  }
}

// Interactive event
export type PlayerPositionSnapshot = {
  playerId: string,
  playerName: string,
  x: number,
  y: number,
  heading: Direction,
}

export interface InteractiveEvent extends BaseWSEvent {
  type: 'INTERACTIVE_CHOICE_REQUEST'
  gameId: string
  payload: {
    playerId: string
    roundId: string
    cardIndex: number
    options: string[]
    cardType: string
    currentPlayerPositions: PlayerPositionSnapshot[]
  }
}
// Type guards for event type checking
export function isGameListEvent(event: BaseWSEvent): event is GameListEvent {
  return ['GAME_CREATED', 'GAME_DELETED', 'GAME_LIST_REFRESH', 'PLAYER_JOINED', 'GAME_STATUS_CHANGED'].includes(event.type)
}

export function isLobbyEvent(event: BaseWSEvent): event is LobbyEvent {
  return ['USER_JOINED_LOBBY', 'USER_LEFT_LOBBY'].includes(event.type)
}

export function isGameEvent(event: BaseWSEvent): event is GameEvent {
  return [
    'GAME_STATUS_CHANGED',
    'PLAYER_JOINED',
    'PLAYER_LEFT',
    'CHECKPOINT_REACHED',
    'PLAYER_FINISHED_PROGRAMMING',
    'WINNER_SELECTED',
    'INTERACTIVE_CHOICE_REQUEST',
    'PROGRAMMING_TIMER_STARTED', 
    'PROGRAMMING_TIME_EXPIRED'
  ].includes(event.type)
}

export function isRoundEvent(event: BaseWSEvent): event is RoundEvent {
  return event.type === 'ROUND_PHASE_CHANGED'
}

export function isInteractiveEvent(event: BaseWSEvent): event is InteractiveEvent {
  return event.type === 'INTERACTIVE_CHOICE_REQUEST'
}

// Legacy interface for backward compatibility
export interface WSEvent {
  type: string
  gameId?: string
  payload: unknown
  ts: string
}

export interface WSConnection {
  connect: () => void
  disconnect: () => void
  isConnected: boolean
  subscribeToGame: (gameId: string, callback: (event: WSEvent) => void) => () => void
  // Optional helper to send interactive choice responses back to the backend
  sendInteractiveChoiceResponse?: (gameId: string, payload: {
    playerId: string
    roundId: string
    cardIndex: number
    chosenCommand: string
  }) => void
}
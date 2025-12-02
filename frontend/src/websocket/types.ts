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
  type: 'GAME_STATUS_CHANGED' | 'PLAYER_JOINED' | 'PLAYER_LEFT' | 'CHECKPOINT_REACHED' | 'PLAYER_FINISHED_PROGRAMMING' | 'WINNER_SELECTED' | 'TIMER_STARTED' | 'TIMER_UPDATE' | 'TIMER_EXPIRED'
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

// Type guards for event type checking
export function isGameListEvent(event: BaseWSEvent): event is GameListEvent {
  return ['GAME_CREATED', 'GAME_DELETED', 'GAME_LIST_REFRESH', 'PLAYER_JOINED', 'GAME_STATUS_CHANGED'].includes(event.type)
}

export function isLobbyEvent(event: BaseWSEvent): event is LobbyEvent {
  return ['USER_JOINED_LOBBY', 'USER_LEFT_LOBBY'].includes(event.type)
}

export function isGameEvent(event: BaseWSEvent): event is GameEvent {
  return ['GAME_STATUS_CHANGED', 'PLAYER_JOINED', 'PLAYER_LEFT', 'CHECKPOINT_REACHED', 'PLAYER_FINISHED_PROGRAMMING', 'WINNER_SELECTED', 'TIMER_STARTED', 'TIMER_UPDATE', 'TIMER_EXPIRED'].includes(event.type)
}

export function isRoundEvent(event: BaseWSEvent): event is RoundEvent {
  return event.type === 'ROUND_PHASE_CHANGED'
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
}
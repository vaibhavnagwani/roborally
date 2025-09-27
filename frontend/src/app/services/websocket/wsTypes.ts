export interface WSEvent {
  type: string
  gameId?: string
  payload: any
  ts: string
}

export interface WSConnection {
  connect: () => void
  disconnect: () => void
  isConnected: boolean
  subscribeToGame: (gameId: string, callback: (event: WSEvent) => void) => () => void
}
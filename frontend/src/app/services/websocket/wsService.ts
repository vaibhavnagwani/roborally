import { wsClient } from './wsClient'
import type { WSEvent } from './wsTypes'

export class WSService {
  private static instance: WSService
  private gameSubscriptions = new Map<string, Set<(event: WSEvent) => void>>()
  private lobbySubscriptions = new Set<(event: WSEvent) => void>()

  static getInstance(): WSService {
    if (!WSService.instance) {
      WSService.instance = new WSService()
    }
    return WSService.instance
  }

  initialize(): void {
    wsClient.connect()
  }

  cleanup(): void {
    wsClient.disconnect()
    this.gameSubscriptions.clear()
    this.lobbySubscriptions.clear()
  }

  subscribeToGame(gameId: string, callback: (event: WSEvent) => void): () => void {
    if (!this.gameSubscriptions.has(gameId)) {
      this.gameSubscriptions.set(gameId, new Set())
      
      // Subscribe to the actual WebSocket topic
      wsClient.subscribeToGame(gameId, (event) => {
        const callbacks = this.gameSubscriptions.get(gameId)
        if (callbacks) {
          callbacks.forEach(cb => cb(event))
        }
      })
    }

    const callbacks = this.gameSubscriptions.get(gameId)!
    callbacks.add(callback)

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback)
      if (callbacks.size === 0) {
        this.gameSubscriptions.delete(gameId)
      }
    }
  }
}

export const wsService = WSService.getInstance()
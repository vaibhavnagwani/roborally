import { wsClient } from './wsClient'
import type { WSEvent } from './wsTypes'

export class WSService {
  private static instance: WSService
  private gameSubscriptions = new Map<string, Set<(event: WSEvent) => void>>()
  private lobbySubscriptions = new Set<(event: WSEvent) => void>()
  private authEventListeners: (() => void)[] = []

  static getInstance(): WSService {
    if (!WSService.instance) {
      WSService.instance = new WSService()
    }
    return WSService.instance
  }

  initialize(): void {
    wsClient.connect()
    this.setupAuthEventListeners()
  }

  private setupAuthEventListeners(): void {
    if (typeof window === 'undefined') return

    // Listen for authentication events
    const handleAuthChange = () => {
      // Reconnect WebSocket with new auth headers
      wsClient.reconnectWithAuth()
    }

    const handleLogout = () => {
      // Disconnect WebSocket on logout
      this.cleanup()
    }

    window.addEventListener('auth:login', handleAuthChange)
    window.addEventListener('auth:logout', handleLogout)
    window.addEventListener('auth:token-expired', handleLogout)
    window.addEventListener('auth:unauthorized', handleLogout)

    // Store listeners for cleanup
    this.authEventListeners.push(
      () => window.removeEventListener('auth:login', handleAuthChange),
      () => window.removeEventListener('auth:logout', handleLogout),
      () => window.removeEventListener('auth:token-expired', handleLogout),
      () => window.removeEventListener('auth:unauthorized', handleLogout)
    )
  }

  cleanup(): void {
    wsClient.disconnect()
    this.gameSubscriptions.clear()
    this.lobbySubscriptions.clear()
    
    // Clean up auth event listeners
    this.authEventListeners.forEach(cleanup => cleanup())
    this.authEventListeners = []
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
import { wsClient } from './wsClient'
import type { WSEvent, GameListEvent, LobbyEvent, RoundEvent, ProgrammingTimerEvent } from './wsTypes'

export class WSService {
  private static instance: WSService
  
  // Subscription tracking for different event types
  private globalGamesSubscriptions = new Set<(event: GameListEvent) => void>()
  private gameSubscriptions = new Map<string, Set<(event: WSEvent) => void>>()
  private lobbySubscriptions = new Map<string, Set<(event: LobbyEvent) => void>>()
  private roundSubscriptions = new Map<string, Set<(event: RoundEvent) => void>>()
  private programmingSubscriptions = new Map<string, Set<(event: ProgrammingTimerEvent | WSEvent) => void>>()
  
  // WebSocket unsubscribe functions
  private globalGamesUnsubscribe: (() => void) | null = null
  private gameUnsubscribers = new Map<string, () => void>()
  private lobbyUnsubscribers = new Map<string, () => void>()
  private roundUnsubscribers = new Map<string, () => void>()
  private programmingUnsubscribers = new Map<string, () => void>()
  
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
    // Unsubscribe from all WebSocket topics
    if (this.globalGamesUnsubscribe) {
      this.globalGamesUnsubscribe()
      this.globalGamesUnsubscribe = null
    }
    
    this.gameUnsubscribers.forEach(unsub => unsub())
    this.gameUnsubscribers.clear()
    
    this.lobbyUnsubscribers.forEach(unsub => unsub())
    this.lobbyUnsubscribers.clear()
    
    this.roundUnsubscribers.forEach(unsub => unsub())
    this.roundUnsubscribers.clear()
    
    this.programmingUnsubscribers.forEach(unsub => unsub())
    this.programmingUnsubscribers.clear()
    
    // Clear all subscription callbacks
    this.globalGamesSubscriptions.clear()
    this.gameSubscriptions.clear()
    this.lobbySubscriptions.clear()
    this.roundSubscriptions.clear()
    this.programmingSubscriptions.clear()
    
    // Disconnect WebSocket
    wsClient.disconnect()
    
    // Clean up auth event listeners
    this.authEventListeners.forEach(cleanup => cleanup())
    this.authEventListeners = []
  }

  /**
   * Subscribe to global game list events (game creation, deletion, etc.)
   * Implements deduplication - only one WebSocket subscription per topic
   * Multiple components can register callbacks
   */
  subscribeToGlobalGames(callback: (event: GameListEvent) => void): () => void {
    // Add callback to the set
    this.globalGamesSubscriptions.add(callback)
    
    // If this is the first subscription, create the WebSocket subscription
    if (this.globalGamesSubscriptions.size === 1 && !this.globalGamesUnsubscribe) {
      this.globalGamesUnsubscribe = wsClient.subscribeToGlobalGames((event) => {
        // Distribute event to all registered callbacks
        this.globalGamesSubscriptions.forEach(cb => {
          try {
            cb(event)
          } catch (error) {
            console.error('Error in global games callback:', error)
          }
        })
      })
    }

    // Return unsubscribe function
    return () => {
      this.globalGamesSubscriptions.delete(callback)
      
      // If this was the last subscription, unsubscribe from WebSocket
      if (this.globalGamesSubscriptions.size === 0 && this.globalGamesUnsubscribe) {
        this.globalGamesUnsubscribe()
        this.globalGamesUnsubscribe = null
      }
    }
  }

  /**
   * Subscribe to lobby events for a specific game
   * Implements deduplication - only one WebSocket subscription per gameId
   * Multiple components can register callbacks for the same game
   */
  subscribeToLobby(gameId: string, callback: (event: LobbyEvent) => void): () => void {
    // Initialize callback set for this gameId if it doesn't exist
    if (!this.lobbySubscriptions.has(gameId)) {
      this.lobbySubscriptions.set(gameId, new Set())
    }
    
    const callbacks = this.lobbySubscriptions.get(gameId)!
    callbacks.add(callback)
    
    // If this is the first subscription for this game, create the WebSocket subscription
    if (callbacks.size === 1 && !this.lobbyUnsubscribers.has(gameId)) {
      const unsubscribe = wsClient.subscribeToLobby(gameId, (event) => {
        // Distribute event to all registered callbacks for this game
        const gameCallbacks = this.lobbySubscriptions.get(gameId)
        if (gameCallbacks) {
          gameCallbacks.forEach(cb => {
            try {
              cb(event)
            } catch (error) {
              console.error(`Error in lobby callback for game ${gameId}:`, error)
            }
          })
        }
      })
      this.lobbyUnsubscribers.set(gameId, unsubscribe)
    }

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback)
      
      // If this was the last subscription for this game, unsubscribe from WebSocket
      if (callbacks.size === 0) {
        this.lobbySubscriptions.delete(gameId)
        
        const unsubscribe = this.lobbyUnsubscribers.get(gameId)
        if (unsubscribe) {
          unsubscribe()
          this.lobbyUnsubscribers.delete(gameId)
        }
      }
    }
  }

  /**
   * Subscribe to game events for a specific game
   * Implements deduplication - only one WebSocket subscription per gameId
   * Multiple components can register callbacks for the same game
   */
  subscribeToGame(gameId: string, callback: (event: WSEvent) => void): () => void {
    // Initialize callback set for this gameId if it doesn't exist
    if (!this.gameSubscriptions.has(gameId)) {
      this.gameSubscriptions.set(gameId, new Set())
    }
    
    const callbacks = this.gameSubscriptions.get(gameId)!
    callbacks.add(callback)
    
    // If this is the first subscription for this game, create the WebSocket subscription
    if (callbacks.size === 1 && !this.gameUnsubscribers.has(gameId)) {
      const unsubscribe = wsClient.subscribeToGame(gameId, (event) => {
        // Distribute event to all registered callbacks for this game
        const gameCallbacks = this.gameSubscriptions.get(gameId)
        if (gameCallbacks) {
          gameCallbacks.forEach(cb => {
            try {
              cb(event)
            } catch (error) {
              console.error(`Error in game callback for game ${gameId}:`, error)
            }
          })
        }
      })
      this.gameUnsubscribers.set(gameId, unsubscribe)
    }

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback)
      
      // If this was the last subscription for this game, unsubscribe from WebSocket
      if (callbacks.size === 0) {
        this.gameSubscriptions.delete(gameId)
        
        const unsubscribe = this.gameUnsubscribers.get(gameId)
        if (unsubscribe) {
          unsubscribe()
          this.gameUnsubscribers.delete(gameId)
        }
      }
    }
  }

  /**
   * Subscribe to round phase events for a specific game
   * Implements deduplication - only one WebSocket subscription per gameId
   * Multiple components can register callbacks for the same game
   */
  subscribeToRound(gameId: string, callback: (event: RoundEvent) => void): () => void {
    // Initialize callback set for this gameId if it doesn't exist
    if (!this.roundSubscriptions.has(gameId)) {
      this.roundSubscriptions.set(gameId, new Set())
    }
    
    const callbacks = this.roundSubscriptions.get(gameId)!
    callbacks.add(callback)
    
    // If this is the first subscription for this game, create the WebSocket subscription
    if (callbacks.size === 1 && !this.roundUnsubscribers.has(gameId)) {
      const unsubscribe = wsClient.subscribeToRound(gameId, (event) => {
        // Distribute event to all registered callbacks for this game
        const gameCallbacks = this.roundSubscriptions.get(gameId)
        if (gameCallbacks) {
          gameCallbacks.forEach(cb => {
            try {
              cb(event)
            } catch (error) {
              console.error(`Error in round callback for game ${gameId}:`, error)
            }
          })
        }
      })
      this.roundUnsubscribers.set(gameId, unsubscribe)
    }

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback)
      
      // If this was the last subscription for this game, unsubscribe from WebSocket
      if (callbacks.size === 0) {
        this.roundSubscriptions.delete(gameId)
        
        const unsubscribe = this.roundUnsubscribers.get(gameId)
        if (unsubscribe) {
          unsubscribe()
          this.roundUnsubscribers.delete(gameId)
        }
      }
    }
  }

  /**
   * Subscribe to programming phase events (timer events and player finished events) for a specific game
   * Implements deduplication - only one WebSocket subscription per gameId
   * Multiple components can register callbacks for the same game
   */
  subscribeToProgramming(gameId: string, callback: (event: ProgrammingTimerEvent | WSEvent) => void): () => void {
    // Initialize callback set for this gameId if it doesn't exist
    if (!this.programmingSubscriptions.has(gameId)) {
      this.programmingSubscriptions.set(gameId, new Set())
    }
    
    const callbacks = this.programmingSubscriptions.get(gameId)!
    callbacks.add(callback)
    
    // If this is the first subscription for this game, create the WebSocket subscription
    if (callbacks.size === 1 && !this.programmingUnsubscribers.has(gameId)) {
      const unsubscribe = wsClient.subscribeToProgramming(gameId, (event) => {
        // Distribute event to all registered callbacks for this game
        const gameCallbacks = this.programmingSubscriptions.get(gameId)
        if (gameCallbacks) {
          gameCallbacks.forEach(cb => {
            try {
              cb(event)
            } catch (error) {
              console.error(`Error in programming callback for game ${gameId}:`, error)
            }
          })
        }
      })
      this.programmingUnsubscribers.set(gameId, unsubscribe)
    }

    // Return unsubscribe function
    return () => {
      callbacks.delete(callback)
      
      // If this was the last subscription for this game, unsubscribe from WebSocket
      if (callbacks.size === 0) {
        this.programmingSubscriptions.delete(gameId)
        
        const unsubscribe = this.programmingUnsubscribers.get(gameId)
        if (unsubscribe) {
          unsubscribe()
          this.programmingUnsubscribers.delete(gameId)
        }
      }
    }
  }
}

export const wsService = WSService.getInstance()
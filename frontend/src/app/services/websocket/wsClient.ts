import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { WSConnection, WSEvent, GameListEvent, LobbyEvent, RoundEvent, ProgrammingTimerEvent } from './wsTypes'
import type { StompSubscription } from '@stomp/stompjs'

export type ConnectionState = 'connecting' | 'connected' | 'disconnected'

class WebSocketClient implements WSConnection {
  private client: Client
  private connected = false
  private connectionState: ConnectionState = 'disconnected'
  private subscriptions = new Map<string, StompSubscription>()
  private pendingSubscriptions: Array<() => void> = []
  private reconnectAttempts = 0
  private maxReconnectDelay = 30000 // 30 seconds max

  constructor() {
    // Use the same base URL as HTTP client but with /ws endpoint
    const apiBase = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080'
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || `${apiBase}/ws`
    
    this.client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      debug: (str) => {
        console.log('[WebSocket Debug]', str)
      },
      connectHeaders: this.getAuthHeaders(),
      onConnect: () => {
        console.log('WebSocket connected')
        this.connected = true
        this.connectionState = 'connected'
        this.reconnectAttempts = 0
        
        // Restore all active subscriptions
        this.restoreSubscriptions()
        
        // Execute pending subscriptions
        this.pendingSubscriptions.forEach(subscribe => subscribe())
        this.pendingSubscriptions = []
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected')
        this.connected = false
        this.connectionState = 'disconnected'
      },
      onWebSocketClose: () => {
        // Calculate exponential backoff for next reconnection: 5s, 10s, 20s, 30s (max)
        const delays = [5000, 10000, 20000, 30000]
        const delay = delays[Math.min(this.reconnectAttempts, delays.length - 1)]
        console.log(`Will reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1})`)
        this.client.reconnectDelay = delay
        this.reconnectAttempts++
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame)
        // Handle authentication errors
        if (frame.headers?.message?.includes('Unauthorized') || frame.headers?.message?.includes('401')) {
          console.error('WebSocket authentication failed')
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth:websocket-unauthorized'))
          }
        }
      },
      reconnectDelay: 5000, // Start with 5 seconds
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    })
  }

  private restoreSubscriptions(): void {
    // Store current subscriptions to restore
    const topicsToRestore = Array.from(this.subscriptions.keys())
    
    // Clear old subscription objects (they're invalid after reconnect)
    this.subscriptions.clear()
    
    // Trigger re-subscription by dispatching a custom event
    // The wsService will handle re-subscribing through its stored callbacks
    if (typeof window !== 'undefined' && topicsToRestore.length > 0) {
      window.dispatchEvent(new CustomEvent('websocket:reconnected', {
        detail: { topics: topicsToRestore }
      }))
    }
  }

  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {}
    
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('rr_jwt_token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    }
    
    return headers
  }

  connect(): void {
    if (!this.client.active) {
      this.connectionState = 'connecting'
      // Update auth headers before connecting
      this.client.connectHeaders = this.getAuthHeaders()
      this.client.activate()
    }
  }

  getConnectionState(): ConnectionState {
    return this.connectionState
  }

  reconnectWithAuth(): void {
    if (this.client.active) {
      this.disconnect()
    }
    // Update auth headers and reconnect
    this.client.connectHeaders = this.getAuthHeaders()
    this.connect()
  }

  disconnect(): void {
    if (this.client.active) {
      this.subscriptions.forEach(subscription => subscription.unsubscribe())
      this.subscriptions.clear()
      this.pendingSubscriptions = []
      this.connectionState = 'disconnected'
      this.client.deactivate()
    }
  }

  get isConnected(): boolean {
    return this.connected && this.client.active
  }

  private executeWhenConnected(callback: () => void): void {
    if (this.isConnected) {
      callback()
    } else {
      this.pendingSubscriptions.push(callback)
    }
  }

  subscribeToGlobalGames(callback: (event: GameListEvent) => void): () => void {
    const topic = '/topic/games'

    const doSubscribe = () => {
      const subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: GameListEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing GameListEvent:', error)
        }
      })
      this.subscriptions.set(topic, subscription)
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      const subscription = this.subscriptions.get(topic)
      if (subscription) {
        subscription.unsubscribe()
        this.subscriptions.delete(topic)
      }
    }

    return unsubscribe
  }

  subscribeToLobby(gameId: string, callback: (event: LobbyEvent) => void): () => void {
    const topic = `/topic/${gameId}/lobby/`

    const doSubscribe = () => {
      const subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: LobbyEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing LobbyEvent:', error)
        }
      })
      this.subscriptions.set(topic, subscription)
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      const subscription = this.subscriptions.get(topic)
      if (subscription) {
        subscription.unsubscribe()
        this.subscriptions.delete(topic)
      }
    }

    return unsubscribe
  }

  subscribeToGame(gameId: string, callback: (event: WSEvent) => void): () => void {
    const topic = `/topic/game/${gameId}`

    const doSubscribe = () => {
      const subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: WSEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      })
      this.subscriptions.set(topic, subscription)
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      const subscription = this.subscriptions.get(topic)
      if (subscription) {
        subscription.unsubscribe()
        this.subscriptions.delete(topic)
      }
    }

    return unsubscribe
  }

  subscribeToRound(gameId: string, callback: (event: RoundEvent) => void): () => void {
    const topic = `/topic/${gameId}/round-phase/`

    const doSubscribe = () => {
      const subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: RoundEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing RoundEvent:', error)
        }
      })
      this.subscriptions.set(topic, subscription)
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      const subscription = this.subscriptions.get(topic)
      if (subscription) {
        subscription.unsubscribe()
        this.subscriptions.delete(topic)
      }
    }

    return unsubscribe
  }

  subscribeToProgramming(gameId: string, callback: (event: ProgrammingTimerEvent | WSEvent) => void): () => void {
    const topic = `/topic/${gameId}/programming/`

    const doSubscribe = () => {
      const subscription = this.client.subscribe(topic, (message) => {
        try {
          const data = JSON.parse(message.body)
          // Check if it's a timer event or a game event
          if (data.type && ['PROGRAMMING_TIMER_STARTED', 'PROGRAMMING_TIMER_UPDATE', 'PROGRAMMING_TIMER_EXPIRED'].includes(data.type)) {
            const event: ProgrammingTimerEvent = data
            callback(event)
          } else {
            // It's a game event (like PLAYER_FINISHED_PROGRAMMING)
            const event: WSEvent = data
            callback(event)
          }
        } catch (error) {
          console.error('Error parsing Programming/Game event:', error)
        }
      })
      this.subscriptions.set(topic, subscription)
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      const subscription = this.subscriptions.get(topic)
      if (subscription) {
        subscription.unsubscribe()
        this.subscriptions.delete(topic)
      }
    }

    return unsubscribe
  }
}

// Singleton instance
export const wsClient = new WebSocketClient()
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { WSConnection, WSEvent } from './wsTypes'
import type { StompSubscription } from '@stomp/stompjs'
import { RoundPhaseChangedEvent } from '@/types/api'

class WebSocketClient implements WSConnection {
  private client: Client
  private connected = false
  private subscriptions = new Map<string, () => void>()
  private pendingSubscriptions: Array<() => void> = []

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
        // Execute pending subscriptions
        this.pendingSubscriptions.forEach(subscribe => subscribe())
        this.pendingSubscriptions = []
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected')
        this.connected = false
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
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    })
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
      // Update auth headers before connecting
      this.client.connectHeaders = this.getAuthHeaders()
      this.client.activate()
    }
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
      this.subscriptions.forEach(unsubscribe => unsubscribe())
      this.subscriptions.clear()
      this.pendingSubscriptions = []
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

  subscribeToGame(gameId: string, callback: (event: WSEvent) => void): () => void {
    const topic = `/topic/game/${gameId}`
    let subscription: StompSubscription | null = null

    const doSubscribe = () => {
      subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: WSEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      })
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      if (subscription) {
        subscription.unsubscribe()
      }
      this.subscriptions.delete(topic)
    }

    this.subscriptions.set(topic, unsubscribe)
    return unsubscribe
  }

  subscribeToRound(gameId: string, callback: (event: RoundPhaseChangedEvent) => void): () => void {
    const topic = `/topic/${gameId}/round-phase/`
    let subscription: StompSubscription | null = null

    const doSubscribe = () => {
      subscription = this.client.subscribe(topic, (message) => {
        try {
          const event: RoundPhaseChangedEvent = JSON.parse(message.body)
          callback(event)
        } catch (error) {
          console.error('Error parsing RoundPhaseChangedEvent:', error)
        }
      })
    }

    this.executeWhenConnected(doSubscribe)

    const unsubscribe = () => {
      if (subscription) {
        subscription.unsubscribe()
      }
      this.subscriptions.delete(topic)
    }

    this.subscriptions.set(topic, unsubscribe)
    return unsubscribe
  }
}

// Singleton instance
export const wsClient = new WebSocketClient()
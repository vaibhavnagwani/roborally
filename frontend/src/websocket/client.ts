import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import type { WSConnection, WSEvent, GameListEvent } from './types'
import type { StompSubscription } from '@stomp/stompjs'

/*
  Authors: 
  Nathan Ferreira, s243231
  Simon
*/

export type ConnectionState = 'connecting' | 'connected' | 'disconnected'

class WebSocketClient implements WSConnection {
  private client: Client
  private connected = false
  private connectionState: ConnectionState = 'disconnected'

  // Multiplexing: Map topic -> { stompSub, callbacks }
  private topicSubscriptions = new Map<string, {
    stompSubscription?: StompSubscription
    callbacks: Set<(event: WSEvent) => void>
  }>()

  private pendingSubscriptions: Array<() => void> = []
  private reconnectAttempts = 0

  // Event listeners cleanup
  private authCleanup: (() => void) | null = null

  constructor() {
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

        // Resubscribe to all topics
        this.resubscribeAll()

        // Execute pending actions
        this.pendingSubscriptions.forEach(action => action())
        this.pendingSubscriptions = []
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected')
        this.connected = false
        this.connectionState = 'disconnected'
      },
      onWebSocketClose: () => {
        const delays = [5000, 10000, 20000, 30000]
        const delay = delays[Math.min(this.reconnectAttempts, delays.length - 1)]
        console.log(`Will reconnect in ${delay}ms (attempt ${this.reconnectAttempts + 1})`)
        this.client.reconnectDelay = delay
        this.reconnectAttempts++
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame)
        if (frame.headers?.message?.includes('Unauthorized') || frame.headers?.message?.includes('401')) {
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

  private setupAuthListeners() {
    if (typeof window === 'undefined' || this.authCleanup) return

    const handleAuthChange = () => this.reconnectWithAuth()
    const handleLogout = () => this.disconnect()

    window.addEventListener('auth:login', handleAuthChange)
    window.addEventListener('auth:logout', handleLogout)
    window.addEventListener('auth:token-expired', handleLogout)
    window.addEventListener('auth:unauthorized', handleLogout)

    this.authCleanup = () => {
      window.removeEventListener('auth:login', handleAuthChange)
      window.removeEventListener('auth:logout', handleLogout)
      window.removeEventListener('auth:token-expired', handleLogout)
      window.removeEventListener('auth:unauthorized', handleLogout)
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
    this.setupAuthListeners()
    if (!this.client.active) {
      this.connectionState = 'connecting'
      this.client.connectHeaders = this.getAuthHeaders()
      this.client.activate()
    }
  }

  getConnectionState(): ConnectionState {
    return this.connectionState
  }

  disconnect(): void {
    if (this.client.active) {
      this.client.deactivate()
    }
    this.topicSubscriptions.clear()
    this.connected = false
    this.connectionState = 'disconnected'
  }

  reconnectWithAuth(): void {
    if (this.client.active) {
      this.client.deactivate()
    }
    this.client.connectHeaders = this.getAuthHeaders()
    this.client.activate()
  }

  private resubscribeAll() {
    this.topicSubscriptions.forEach((state, topic) => {
      this.performSubscription(topic, state)
    })
  }

  private performSubscription(topic: string, state: { stompSubscription?: StompSubscription, callbacks: Set<(event: WSEvent) => void> }) {
    if (!this.client.active || !this.connected) return

    // If already subscribed at STOMP level, don't do it again
    if (state.stompSubscription) return

    try {
      const sub = this.client.subscribe(topic, (message) => {
        try {
          const event = JSON.parse(message.body) as WSEvent
          // Fan-out to all callbacks
          state.callbacks.forEach(cb => {
            try {
              cb(event)
            } catch (e) {
              console.error(`Error in callback for ${topic}:`, e)
            }
          })
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      })
      state.stompSubscription = sub
    } catch (error) {
      console.error(`Failed to subscribe to ${topic}:`, error)
    }
  }

  private subscribe(topic: string, callback: (event: WSEvent) => void): () => void {
    // Get or create topic state
    let state = this.topicSubscriptions.get(topic)
    if (!state) {
      state = { callbacks: new Set() }
      this.topicSubscriptions.set(topic, state)
    }

    // Add callback
    state.callbacks.add(callback)

    // Perform STOMP subscription if connected and not yet subscribed
    if (this.isConnected && !state.stompSubscription) {
      this.performSubscription(topic, state)
    } else if (!this.isConnected) {
      this.pendingSubscriptions.push(() => {
        if (this.isConnected && !state?.stompSubscription) {
          this.performSubscription(topic, state!)
        }
      })
    }

    // Return unsubscribe function
    return () => {
      const currentState = this.topicSubscriptions.get(topic)
      if (currentState) {
        currentState.callbacks.delete(callback)

        // If no more callbacks, unsubscribe from STOMP
        if (currentState.callbacks.size === 0) {
          if (currentState.stompSubscription) {
            currentState.stompSubscription.unsubscribe()
          }
          this.topicSubscriptions.delete(topic)
        }
      }
    }
  }

  get isConnected(): boolean {
    return this.connected && this.client.active
  }

  // Public API
  sendInteractiveChoiceResponse(gameId: string, payload: {
    playerId: string
    roundId: string
    cardIndex: number
    chosenCommand: string
  }): void {
    if (!this.isConnected) {
      console.warn('WebSocket not connected; cannot send interactive choice response')
      return
    }

    try {
      this.client.publish({
        destination: `/app/game/${gameId}/interactive-choice-response`,
        body: JSON.stringify(payload),
      })
    } catch (err) {
      console.error('Failed to send interactive choice response', err)
    }
  }

  subscribeToGlobalGames(callback: (event: GameListEvent) => void): () => void {
    return this.subscribe('/topic/games', callback as unknown as (event: WSEvent) => void)
  }

  subscribeToGame(gameId: string, callback: (event: WSEvent) => void): () => void {
    return this.subscribe(`/topic/game/${gameId}`, callback)
  }
}

// Singleton instance
export const wsClient = new WebSocketClient()
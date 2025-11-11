import type { RoboRallyCard, HandCard, ProgrammingCard } from '@/types/cards'
import { generateDeck, generatePlayerHand, getCardByType } from './cardData'
import { http } from './http'

export interface CardService {
  getDeck: () => RoboRallyCard[]
  getPlayerHand: (playerId: string, handSize?: number) => HandCard[]
  getPlayerHandAsync?: (playerId: string, handSize?: number, gameId?: string) => Promise<HandCard[]>
  submitProgrammingCardsAsync?: (playerId: string, selectedCards: HandCard[], gameId?: string) => Promise<unknown>
  selectCard: (hand: HandCard[], cardId: string, register: number) => HandCard[]
  deselectCard: (hand: HandCard[], cardId: string) => HandCard[]
  getProgrammingCards: (selectedCards: HandCard[]) => ProgrammingCard[]
  shuffleDeck: (deck: RoboRallyCard[]) => RoboRallyCard[]
}

class CardServiceImplementation implements CardService {
  private playerHands: Map<string, HandCard[]> = new Map()
  private deck: RoboRallyCard[] = generateDeck()

  getDeck(): RoboRallyCard[] {
    return [...this.deck]
  }

  getPlayerHand(playerId: string, handSize: number = 9): HandCard[] {
    if (!this.playerHands.has(playerId)) {
      const newHand = generatePlayerHand(this.deck, handSize)
      this.playerHands.set(playerId, newHand)
    }
    return [...(this.playerHands.get(playerId) || [])]
  }

  selectCard(hand: HandCard[], cardId: string, register: number): HandCard[] {
    return hand.map(card => 
      card.id === cardId 
        ? { ...card, selected: true, register }
        : card
    )
  }

  deselectCard(hand: HandCard[], cardId: string): HandCard[] {
    const cardToDeselect = hand.find(c => c.id === cardId)
    const oldRegister = cardToDeselect?.register || 0
    return hand.map(card => 
      card.id === cardId 
        ? { ...card, selected: false, register: null }
        : { ...card, register: card.register && card.register > oldRegister ? card.register - 1 : card.register }
    )
  }

  getProgrammingCards(selectedCards: HandCard[]): ProgrammingCard[] {
    return selectedCards
      .filter(card => card.selected)
      .sort((a, b) => (a.register || 0) - (b.register || 0))
      .map(card => ({
        ...card,
        register: card.register!
      }))
  }

  shuffleDeck(deck: RoboRallyCard[]): RoboRallyCard[] {
    return [...deck].sort(() => Math.random() - 0.5)
  }

  // Additional utility methods
  drawCard(playerId: string): HandCard | null {
    const hand = this.playerHands.get(playerId) || []
    if (hand.length >= 9) return null // Hand is full
    
    const availableCards = this.deck.filter(card => 
      !hand.some(handCard => handCard.id === card.id)
    )
    
    if (availableCards.length === 0) return null
    
    const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)]
    const newHandCard: HandCard = { ...randomCard, selected: false }
    
    this.playerHands.set(playerId, [...hand, newHandCard])
    return newHandCard
  }

  discardCard(playerId: string, cardId: string): boolean {
    const hand = this.playerHands.get(playerId) || []
    const updatedHand = hand.filter(card => card.id !== cardId)
    
    if (updatedHand.length === hand.length) return false // Card not found
    
    this.playerHands.set(playerId, updatedHand)
    return true
  }

  resetPlayerHand(playerId: string): void {
    this.playerHands.delete(playerId)
  }

  getSelectedCards(playerId: string): HandCard[] {
    const hand = this.playerHands.get(playerId) || []
    return hand.filter(card => card.selected)
  }

  // Update player hand in internal storage
  updatePlayerHand(playerId: string, updatedHand: HandCard[]): void {
    this.playerHands.set(playerId, updatedHand)
  }

  // Fetch a player's hand from backend and update local cache
  async getPlayerHandAsync(playerId: string, handSize: number = 9, gameId?: string): Promise<HandCard[]> {
    // If a gameId is provided, prefer the canonical playermat endpoint to get random cards
    if (gameId) {
      try {
        const res = await http.get<string[]>(`/api/playermat/random-cards`, {
          params: { gameId: gameId, playerId: playerId },
          headers: { 'Cache-Control': 'no-cache' }
        })
        const cmds = res.data || []
        // Map server command enums to client card types
        const serverToClientMap: Record<string, string> = {
          FORWARD: 'MOVE_1',        // server forward -> Move 1
          RIGHT: 'TURN_RIGHT',      // server right -> Turn Right
          LEFT: 'TURN_LEFT',        // server left -> Turn Left
          FAST_FORWARD: 'MOVE_2',   // server FAST_FORWARD -> client MOVE_2 (2-step)
          FF_FORWARD: 'MOVE_3',     // server FF_FORWARD -> client MOVE_3 (3-step)
          MOVE_BACKWARD: 'BACK_UP', // server move backward -> Back Up
          U_TURN: 'U_TURN',
          POWER_UP: 'POWER_UP',
          AGAIN: 'AGAIN'
        }

        const hand: HandCard[] = cmds.slice(0, handSize).map((cmd, idx) => {
          const mapped = serverToClientMap[cmd] ?? 'MOVE_1'
          const base = getCardByType(mapped) || { type: 'MOVE_1', name: 'Move 1', description: ''}
          return { ...base, id: `srv-${mapped}-${idx}-${Date.now()}`, selected: false }
        })

        this.playerHands.set(playerId, hand)
        return [...hand]
      } catch (err) {
        console.warn('Failed to fetch random cards from playermat endpoint, falling back', err)
        // fallthrough to legacy endpoint below
      }
    }

    try {
      const res = await http.get<HandCard[]>(`/api/game/${playerId}/hand?size=${handSize}`)
      const hand = res.data
      this.playerHands.set(playerId, hand)
      return [...hand]
    } catch (err) {
      // On error, fall back to local generation and return that
      console.warn('Failed to fetch player hand from backend, falling back to local hand', err)
      const fallback = this.getPlayerHand(playerId, handSize)
      return fallback
    }
  }

  // Submit selected programming cards for a player to the backend
  async submitProgrammingCardsAsync(playerId: string, selectedCards: HandCard[], gameId?: string): Promise<unknown> {
    try {
      const programming = selectedCards
        .filter(c => c.selected)
        .sort((a, b) => (a.register || 0) - (b.register || 0))
        .map(c => ({ id: c.id, register: c.register }))

      // If a gameId is provided, prefer canonical player-mat endpoint which expects an array of command enums
      if (gameId) {
        // Build a mapping from client card types to server enum values.
        const clientToServerMap: Record<string, string> = {
          MOVE_1: 'FORWARD',        // basic forward
          MOVE_2: 'FAST_FORWARD',   // client MOVE_2 -> server FAST_FORWARD (2-step)
          MOVE_3: 'FF_FORWARD',     // client MOVE_3 -> server FF_FORWARD (3-step)
          TURN_RIGHT: 'RIGHT',
          TURN_LEFT: 'LEFT',
          U_TURN: 'U_TURN',         // server supports U_TURN
          BACK_UP: 'MOVE_BACKWARD',
          POWER_UP: 'POWER_UP',     // server supports POWER_UP
          AGAIN: 'AGAIN'            // server supports AGAIN
        }

        // Convert selected cards -> server enum strings (ordered by register)
        const selectedProgramming = selectedCards
          .filter(c => c.selected)
          .sort((a, b) => (a.register || 0) - (b.register || 0))
          .map(c => ({ type: c.type, register: c.register }))

        const commands = selectedProgramming.map(p => clientToServerMap[p.type] ?? 'FORWARD')
        const discarded = selectedCards
          .filter(c => !c.selected)
          .map(c => clientToServerMap[c.type] ?? 'FORWARD')

        const res = await http.post(
          `/api/playermat/${gameId}/players/${playerId}/register-cards`,
          { selectedCards: commands, discardedCards: discarded }
        )
        return res.data
      }

      // Fallback to legacy endpoint
      const res = await http.post(`/api/game/${playerId}/programming`, { cards: programming })
      return res.data
    } catch (err) {
      console.error('Failed to submit programming cards to backend', err)
      throw err
    }
  }

  // Select card and update internal storage
  selectCardForPlayer(playerId: string, cardId: string, register: number): HandCard[] {
    const hand = this.playerHands.get(playerId) || []
    const updatedHand = this.selectCard(hand, cardId, register)
    this.playerHands.set(playerId, updatedHand)
    return updatedHand
  }

  // Deselect card and update internal storage
  deselectCardForPlayer(playerId: string, cardId: string): HandCard[] {
    const hand = this.playerHands.get(playerId) || []
    const updatedHand = this.deselectCard(hand, cardId)
    this.playerHands.set(playerId, updatedHand)
    return updatedHand
  }
}

// Export singleton instance
export const cardService = new CardServiceImplementation()

// Export types for convenience
export type { RoboRallyCard, HandCard, ProgrammingCard }

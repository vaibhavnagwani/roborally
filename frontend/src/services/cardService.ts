import type { RoboRallyCard, HandCard, ProgrammingCard } from '@/types/cards'
import { generateDeck, generatePlayerHand } from './cardData'

export interface CardService {
  getDeck: () => RoboRallyCard[]
  getPlayerHand: (playerId: string, handSize?: number) => HandCard[]
  selectCard: (hand: HandCard[], cardId: string) => HandCard[]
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

  selectCard(hand: HandCard[], cardId: string): HandCard[] {
    return hand.map(card => 
      card.id === cardId 
        ? { ...card, selected: true }
        : card
    )
  }

  deselectCard(hand: HandCard[], cardId: string): HandCard[] {
    return hand.map(card => 
      card.id === cardId 
        ? { ...card, selected: false }
        : card
    )
  }

  getProgrammingCards(selectedCards: HandCard[]): ProgrammingCard[] {
    return selectedCards
      .filter(card => card.selected)
      .map((card, index) => ({
        ...card,
        register: index + 1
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

  // Select card and update internal storage
  selectCardForPlayer(playerId: string, cardId: string): HandCard[] {
    const hand = this.playerHands.get(playerId) || []
    const updatedHand = this.selectCard(hand, cardId)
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

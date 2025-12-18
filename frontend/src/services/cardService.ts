import { type RoboRallyCard, type HandCard, type ProgrammingCard, serverToClientMap } from '@/types/cards'
import { generateDeck, getCardByType } from './cardData'
import { http } from './http'

/*
  Authors:
  Oscar Cronvall, s252241
  Nathan Ferreira, s243231
*/

export interface CardService {
  getPlayerHandAsync?: (playerId: string, handSize?: number, gameId?: string) => Promise<HandCard[]>
  submitProgrammingCardsAsync?: (playerId: string, selectedCards: HandCard[], gameId?: string) => Promise<unknown>
}

class CardServiceImplementation implements CardService {
  private deck: RoboRallyCard[] = generateDeck()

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

        const hand: HandCard[] = cmds.slice(0, handSize).map((cmd, idx) => {
          const mapped = serverToClientMap[cmd] ?? 'MOVE_1'
          const base = getCardByType(mapped) || { type: 'MOVE_1', name: 'Move 1', description: ''}
          return { ...base, id: `srv-${mapped}-${idx}-${Date.now()}`, selected: false }
        })

        return [...hand]
      } catch (err) {
        console.warn('Failed to fetch random cards from playermat endpoint, falling back', err)
        return []
        // fallthrough to legacy endpoint below
      }
    }

    try {
      const res = await http.get<HandCard[]>(`/api/game/${playerId}/hand?size=${handSize}`)
      const hand = res.data
      return [...hand]
    } catch (err) {
      // On error, fall back to local generation and return that
      console.warn('Failed to fetch player hand from backend', err)
      return []
    }
  }

  // Submit selected programming cards for a player to the backend
  async submitProgrammingCardsAsync(playerId: string, playerHand: HandCard[], gameId?: string): Promise<unknown> {
    try {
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
          AGAIN: 'AGAIN',           // server supports AGAIN
          // Interactive cards are sent as INTERACTIVE so the backend can ask for a choice
          INTERACTIVE: 'INTERACTIVE',
          INTERACTIVE_L_R_UTURN: 'INTERACTIVE_L_R_UTURN',
        }

        // Convert selected cards -> server enum strings (ordered by register)
        const selectedProgramming = playerHand
          .filter(c => c.selected)
          .sort((a, b) => (a.register || 0) - (b.register || 0))
          .map(c => clientToServerMap[c.type] ?? 'FORWARD')

        const discarded = playerHand
          .filter(c => !c.selected)
          .map(c => clientToServerMap[c.type] ?? 'FORWARD')

        const res = await http.post(
          `/api/playermat/${gameId}/players/${playerId}/register-cards`,
          { selectedCards: selectedProgramming, discardedCards: discarded },
          { timeout: 180000 } // 180s timeout to account for interactive cards
        )
        return res.data
      }
    } catch (err) {
      console.error('Failed to submit programming cards to backend', err)
      throw err
    }
  }
}

// Export singleton instance
export const cardService = new CardServiceImplementation()

// Export types for convenience
export type { RoboRallyCard, HandCard, ProgrammingCard }

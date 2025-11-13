import type { HandCard } from "@/types/cards";
import {generateDeck} from "./cardData";

export const DECK_SIZE = 20;

export interface PlayerCardPiles{
    drawPile: HandCard[];
    discardPile: HandCard[];
    hand:HandCard[];
}

const pilesByPlayerId = new Map<string, PlayerCardPiles>();

// 1. Creating piles for each player - call it Pile
export function initPlayerPiles(playerId: string){
    if (pilesByPlayerId.has(playerId)) return pilesByPlayerId.get(playerId)!;

    const fullDeck = generateDeck();
    const shuffled = fullDeck.sort(() => Math.random() - 0.5);

    const initialDrawPile = shuffled
    .slice(0, DECK_SIZE)
    .map(card => ({ ...card, selected: false, registter: null}));

    const piles: PlayerCardPiles = {
        drawPile: initialDrawPile,
        discardPile: [],
        hand: [],
    };

    pilesByPlayerId.set(playerId, piles);
    return piles;
}


// 2. Draw 9 cards from Pile
export function drawHand(playerId: string, handSize = 9): HandCard[] {
    const piles = initPlayerPiles(playerId);
  
    if (piles.hand.length > 0) return piles.hand;
  
    if (piles.drawPile.length < handSize) {
      const reshuffle = [...piles.discardPile];
      piles.discardPile = [];
      piles.drawPile = reshuffle.sort(() => Math.random() - 0.5);
    }

    while (piles.hand.length < handSize && piles.drawPile.length > 0) {
      const card = piles.drawPile.shift()!;
      piles.hand.push({ ...card, selected: false, register: null });
    }
  
    return piles.hand;
}

// 3. Trash 9 Cards
export function discardHand(playerId: string) {
    const piles = initPlayerPiles(playerId);
  
    // Move all hand cards to discard pile
    piles.discardPile.push(...piles.hand);
  
    // Clear the hand
    piles.hand = [];
}

// 4. Reset player's deck
export function resetDeck(playerId: string) {
    pilesByPlayerId.delete(playerId);
}
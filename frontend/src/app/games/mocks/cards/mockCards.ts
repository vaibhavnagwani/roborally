import type { RoboRallyCard, HandCard } from '@/types/cards'

// Base card definitions
const baseCards: Omit<RoboRallyCard, 'id'>[] = [
  {
    type: 'MOVE_1',
    name: 'Move 1',
    description: 'Move the robot forward by 1 space.',
    priority: 490,
    energyCost: 0,
    icon: '→'
  },
  {
    type: 'MOVE_2', 
    name: 'Move 2',
    description: 'Move the robot forward by 2 spaces.',
    priority: 670,
    energyCost: 0,
    icon: '→→'
  },
  {
    type: 'MOVE_3',
    name: 'Move 3', 
    description: 'Move the robot forward by 3 spaces.',
    priority: 790,
    energyCost: 0,
    icon: '→→→'
  },
  {
    type: 'TURN_RIGHT',
    name: 'Turn Right',
    description: 'Rotate the robot 90 degrees right.',
    priority: 80,
    energyCost: 0,
    icon: '↻'
  },
  {
    type: 'TURN_LEFT',
    name: 'Turn Left', 
    description: 'Rotate the robot 90 degrees left.',
    priority: 70,
    energyCost: 0,
    icon: '↺'
  },
  {
    type: 'U_TURN',
    name: 'U-turn',
    description: 'Rotate the robot 180 degrees to face the opposite direction.',
    priority: 10,
    energyCost: 0,
    icon: '↶'
  },
  {
    type: 'BACK_UP',
    name: 'Back Up',
    description: 'Move the robot one space backward without changing its orientation.',
    priority: 430,
    energyCost: 0,
    icon: '←'
  },
  {
    type: 'POWER_UP',
    name: 'Power Up',
    description: 'Gain one energy cube.',
    priority: 0,
    energyCost: 0,
    icon: '⚡'
  },
  {
    type: 'AGAIN',
    name: 'Again',
    description: 'Repeat the action programmed in the previous register, or draw a new card if the previous was a damage card.',
    priority: 0,
    energyCost: 0,
    icon: '↻'
  }
]

// Generate a full deck with proper distribution
export const generateMockDeck = (): RoboRallyCard[] => {
  const deck: RoboRallyCard[] = []
  
  // Standard Robo Rally card distribution
  const cardCounts = {
    'MOVE_1': 18,
    'MOVE_2': 12, 
    'MOVE_3': 6,
    'TURN_RIGHT': 18,
    'TURN_LEFT': 18,
    'U_TURN': 6,
    'BACK_UP': 6,
    'POWER_UP': 6,
    'AGAIN': 6
  }
  
  let cardId = 1
  
  Object.entries(cardCounts).forEach(([type, count]) => {
    const baseCard = baseCards.find(card => card.type === type)
    if (baseCard) {
      for (let i = 0; i < count; i++) {
        deck.push({
          ...baseCard,
          id: `card-${cardId++}`
        })
      }
    }
  })
  
  return deck
}

// Generate a hand of cards for a player
export const generatePlayerHand = (deck: RoboRallyCard[], handSize: number = 9): HandCard[] => {
  const shuffled = [...deck].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, handSize).map(card => ({
    ...card,
    selected: false
  }))
}

// Get a specific card by type
export const getCardByType = (type: string): Omit<RoboRallyCard, "id"> | undefined => {
  return baseCards.find(card => card.type === type)
}

// Mock deck for immediate use
export const mockDeck = generateMockDeck()
export const mockPlayerHand = generatePlayerHand(mockDeck, 9)

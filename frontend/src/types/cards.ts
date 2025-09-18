export type CardType = 
  | 'MOVE_1'
  | 'MOVE_2' 
  | 'MOVE_3'
  | 'TURN_RIGHT'
  | 'TURN_LEFT'
  | 'U_TURN'
  | 'BACK_UP'
  | 'POWER_UP'
  | 'AGAIN'

export type CardPriority = number

export interface RoboRallyCard {
  id: string
  type: CardType
  name: string
  description: string
  priority: CardPriority
  energyCost?: number
  icon?: string
}

export interface ProgrammingCard extends RoboRallyCard {
  register: number // 1-5 for programming phase
}

export interface HandCard extends RoboRallyCard {
  selected: boolean
}

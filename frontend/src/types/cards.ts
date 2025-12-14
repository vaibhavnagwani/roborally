export type CardType = 
  | 'MOVE_1'
  | 'MOVE_2' 
  | 'MOVE_3'
  | 'TURN_RIGHT'
  | 'TURN_LEFT'
  | 'U_TURN'
  | 'BACK_UP'
  | 'AGAIN'
  | 'INTERACTIVE'
  | 'INTERACTIVE_L_R_UTURN'


export interface RoboRallyCard {
  id: string
  type: CardType
  name: string
  description: string
  energyCost?: number
  icon?: string
}

export interface ProgrammingCard extends RoboRallyCard {
  register: number // 1-5 for programming phase
}

export interface HandCard extends RoboRallyCard {
  selected: boolean
  register?: number | null
}

export const serverToClientMap: Record<string, string> = {
    FORWARD: 'MOVE_1',        // server forward -> Move 1
    RIGHT: 'TURN_RIGHT',      // server right -> Turn Right
    LEFT: 'TURN_LEFT',        // server left -> Turn Left
    FAST_FORWARD: 'MOVE_2',   // server FAST_FORWARD -> client MOVE_2 (2-step)
    FF_FORWARD: 'MOVE_3',     // server FF_FORWARD -> client MOVE_3 (3-step)
    MOVE_BACKWARD: 'BACK_UP', // server move backward -> Back Up
    U_TURN: 'U_TURN',
    AGAIN: 'AGAIN',
    INTERACTIVE: 'INTERACTIVE', // Interactive movement
    INTERACTIVE_L_R_UTURN: 'INTERACTIVE_L_R_UTURN', // Interactive rotations
  }
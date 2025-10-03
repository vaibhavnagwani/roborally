import { Player } from "../../manipulate_"
import { ProgrammingCard } from "@/types/cards"

export class GameExecutionService {
  static executeCard(card: ProgrammingCard, player: Player, occupied: Set<string>): void {
    console.log(`Executing card: ${card.type} at position:`, player.pion.position)
    
    switch (card.type) {
      case 'MOVE_1':
      case 'MOVE_2':
      case 'MOVE_3':
        const steps = this.getMoveSteps(card.type)
        console.log(`Moving ${steps} steps`)
        player.pion.moveSteps(steps, occupied)
        break
      case 'TURN_LEFT':
        console.log('Turning left')
        player.pion.rotateLeft()
        break
      case 'TURN_RIGHT':
        console.log('Turning right')
        player.pion.rotateRight()
        break
      case 'U_TURN':
        console.log('U-turn')
        player.pion.rotate180()
        break
      case 'BACK_UP':
        console.log('Moving backward')
        player.pion.moveBackward(1, occupied)
        break
      case 'AGAIN':
        console.log('Again card - no action for now')
        // AGAIN logic would be handled by the calling function
        break
      case 'POWER_UP':
        console.log('Power up - no movement')
        // Power up doesn't move the robot
        break
      default:
        console.warn(`Unknown card type: ${card.type}`)
    }
    
    console.log(`New position after card:`, player.pion.position)
  }
  
  private static getMoveSteps(type: string): number {
    return type === 'MOVE_1' ? 1 : type === 'MOVE_2' ? 2 : 3
  }
}
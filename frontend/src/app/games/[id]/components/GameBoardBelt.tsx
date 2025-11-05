"use client"

export type BeltDirection = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'

export interface BeltTile {
    x: number
    y: number
    direction: BeltDirection
  }

export const beltTilesRiskyCrossing: BeltTile[] = [
    // x=0
    { x: 0, y: 2, direction: 'WEST' },
    { x: 0, y: 8, direction: 'EAST' },
  
    // x=1
    { x: 1, y: 0, direction: 'SOUTH' },
    { x: 1, y: 1, direction: 'SOUTH' },
    { x: 1, y: 2, direction: 'WEST' },
    { x: 1, y: 4, direction: 'SOUTH' },
    { x: 1, y: 5, direction: 'SOUTH' },
    { x: 1, y: 6, direction: 'EAST' },
    { x: 1, y: 8, direction: 'EAST' },
  
    // x=2
    { x: 2, y: 3, direction: 'SOUTH' },
    { x: 2, y: 4, direction: 'NORTH' },
    { x: 2, y: 6, direction: 'EAST' },
    { x: 2, y: 8, direction: 'SOUTH' },
    { x: 2, y: 9, direction: 'SOUTH' },
  
    // x=3
    { x: 3, y: 1, direction: 'SOUTH' },
    { x: 3, y: 2, direction: 'SOUTH' },
    { x: 3, y: 3, direction: 'NORTH' },
    { x: 3, y: 6, direction: 'EAST' },
  
    // x=4
    { x: 4, y: 1, direction: 'WEST' },
    { x: 4, y: 6, direction: 'WEST' },
    { x: 4, y: 7, direction: 'SOUTH' },
    { x: 4, y: 8, direction: 'EAST' },
  
    // x=5
    { x: 5, y: 1, direction: 'WEST' },
    { x: 5, y: 2, direction: 'NORTH' },
    { x: 5, y: 3, direction: 'EAST' },
    { x: 5, y: 8, direction: 'EAST' },
  
    // x=6
    { x: 6, y: 3, direction: 'WEST' },
    { x: 6, y: 6, direction: 'SOUTH' },
    { x: 6, y: 7, direction: 'NORTH' },
    { x: 6, y: 8, direction: 'NORTH' },
  
    // x=7
    { x: 7, y: 0, direction: 'NORTH' },
    { x: 7, y: 1, direction: 'NORTH' },
    { x: 7, y: 3, direction: 'WEST' },
    { x: 7, y: 5, direction: 'SOUTH' },
    { x: 7, y: 6, direction: 'NORTH' },
  
    // x=8
    { x: 8, y: 1, direction: 'WEST' },
    { x: 8, y: 3, direction: 'WEST' },
    { x: 8, y: 4, direction: 'NORTH' },
    { x: 8, y: 5, direction: 'NORTH' },
    { x: 8, y: 7, direction: 'EAST' },
    { x: 8, y: 8, direction: 'NORTH' },
    { x: 8, y: 9, direction: 'NORTH' },

    // x=9
    { x: 9, y: 1, direction: 'WEST' },
    { x: 9, y: 7, direction: 'EAST' },
]

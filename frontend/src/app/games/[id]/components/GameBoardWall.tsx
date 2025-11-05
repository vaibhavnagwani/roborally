// GameBoardWall.tsx
"use client"

export type BoardWallDirection = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST'

export interface BoardWall {
  x: number
  y: number
  direction: BoardWallDirection
}

export const wallRiskyCrossing: BoardWall[] = [
  { x: 1, y: 2, direction: 'NORTH' },
  { x: 1, y: 7, direction: 'SOUTH' },
  { x: 2, y: 4, direction: 'EAST' },
  { x: 2, y: 5, direction: 'EAST' },
]
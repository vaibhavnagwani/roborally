"use client"

export type GameVariable = {
  gameID: number
  boardSpace: [number, number]
  playerNumber: number
}

export const defaultGameVariable: GameVariable = {
  gameID: 1,
  boardSpace: [12, 8],
  playerNumber: 3,
}

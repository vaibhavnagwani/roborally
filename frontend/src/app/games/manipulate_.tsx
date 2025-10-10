"use client"

import Figure from "./pion"


export type GameVariable = {
  gameId: number
  boardSpace: [number, number]
  playerNumber: number
}

// EDITED
export const defaultGameVariable: GameVariable = {
  gameId: 1,
  boardSpace: [20, 8],
  playerNumber: 3,
}
//

export type Player = {
  id: string
  pion: Figure
}

export function createPlayers(numPlayers: number, boardSpace: [number, number]): Player[] {
  const players: Player[] = []
  for (let i = 0; i < numPlayers; i++) {
    const x = i;
    const y = i;
    players.push({
      id: (i + 1).toString(),
      pion: new Figure(0, [x, y], boardSpace),
    })
  }
  return players;
}

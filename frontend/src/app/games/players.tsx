"use client"

import Figure from "./pion"

export type Player = {
  id: string
  pion: Figure
}

export function createPlayers(numPlayers: number, boardSpace: [number, number]): Player[] {
  const players: Player[] = []
  for (let i = 0; i < numPlayers; i++) {
    const x = 1
    const y = i % boardSpace[1]
    players.push({
      id: (i + 1).toString(),
      pion: new Figure(0, [x, y], boardSpace),
    })
  }
  return players
}

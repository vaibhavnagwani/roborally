"use client"

import type { Checkpoint } from "@/types/api"

export type CheckpointData = {
  id: string
  number: number
  position: [number, number]
}

export function createCheckpoints(): CheckpointData[] {
  return [
    {
      id: 'checkpoint-1',
      number: 1,
      position: [5, 2]
    },
    {
      id: 'checkpoint-2',
      number: 2,
      position: [8, 5]
    },
    {
      id: 'checkpoint-3',
      number: 3,
      position: [3, 9]
    }
  ]
}

import Figure from "@/app/games/pion"

export type UUID = string

export type CreateGameInput = {
  userId: UUID
  name: string
  width?: number
  height?: number
  numberOfPlayers?: number
}

export type JoinGameInput = {
  userId: UUID
  gameId: UUID
  colour: string
}

export type User = {
  id: UUID
  nickName: string
}

export type BoardPlayer = {
  id: UUID
  name: string
  color: string
  user?: User | null
  pion?: Figure
}

export type Board = {
  id?: UUID
  boardName?: string
  width?: number
  height?: number
  players?: BoardPlayer[]
  current?: BoardPlayer | null
  elements?: Array<BoardElement>
  positions?: Position[]
  checkpoints?: Checkpoint[]
  status?: string
  ownerId?: UUID
}

export type BoardElement = {
  id: UUID
  colour?: string
  name?: string
  userId?: UUID | null
}

export type Game = {
  id: UUID
  status?: string
  numberOfPlayers?: number
  board?: Board | null
  startedAt?: string | null
  rounds?: Array<{ id: UUID; roundNumber: number; startedAt: string }>
}

export type Space = { x: number; y: number; id: number }

export type Position = {
  id: number
  space: Space
  roundNo: number
  time: number
  boardElementId: string
}

export type Checkpoint = {
  id: string
  number: number
  position: [number, number]
}

export type CheckpointProgress = {
  playerId: string
  checkpointNumber: number
  visitedAt: string
}

export type GameBoardResponse = {
  gameId: string
  boardId: string
  height: number
  width: number
  boardName: string
  elements: Array<BoardElement & { heading?: string; boardElementId?: string }>
  spaces: Space[]
  positions: Position[]
  phase: unknown | null
  ownerId: string
  status: string
}
export type UUID = string

export type CreateGameInput = {
  userId: UUID
  name: string
  width?: number
  height?: number
  numberOfPlayers?: number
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
}

export type Board = {
  id?: UUID
  boardName?: string
  width?: number
  height?: number
  players?: BoardPlayer[]
  current?: BoardPlayer | null
}

export type Game = {
  id: UUID
  status?: string
  numberOfPlayers?: number
  board?: Board | null
  startedAt?: string | null
  rounds?: Array<{ id: UUID; roundNumber: number; startedAt: string }>
}


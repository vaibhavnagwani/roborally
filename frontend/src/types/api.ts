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
  username: string
  nickName: string
}

export type RegisterUserInput = {
  username: string
  password: string
  nickname: string
}

export type LoginRequest = {
  username: string
  password: string
}

export type AuthResponse = {
  token: string
  user: User
}

export type LoginResponse = AuthResponse

export type UserSession = {
  token: string
  user: User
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
  elements?: Array<BoardElement>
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


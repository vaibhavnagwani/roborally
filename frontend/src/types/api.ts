import Figure from "@/app/games/pion"

/*
  Authors: 
  Simon
  Nathan Ferreira, s243231
*/

export type UUID = string

export type BoardType = 'RISKY_CROSSING' | 'HIGH_OCTANE' | 'SPRINT_CRAMP'

export type CreateGameInput = {
  userId: UUID
  name: string
  numberOfPlayers?: number
  boardType?: BoardType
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
  pion?: Figure
  heading?: string
  checkpointsPassed?: number
}

export type Board = {
  id?: string
  boardName?: string
  width?: number
  height?: number
  players?: BoardPlayer[]
  current?: BoardPlayer | null
  elements?: BoardElement[]
  positions?: Position[]
  status?: string
  /**
   * Current round phase for this game's board.
   * Backend enum: UPGRADE | PROGRAMMING | ACTIVATION
   */
  phase?: string
  ownerId?: string
  checkpoints?: CheckpointData[]
  latestRoundId?: string
  spaces?: Space[]
}

export type BoardElement = {
  id: UUID
  colour?: Colour
  name?: string
  userId?: UUID | null
  type?: ElementType
  number?: number // For checkpoint sequence number
  player?: BoardElement // For gear elements
  wallPosition?: Direction // For wall elements
  direction?: Direction // For conveyor belts
  heading?: string // For player elements
  checkpointsPassed?: number // For player elements
}

export type Game = {
  id: UUID
  status?: string
  numberOfPlayers?: number
  board?: Board | null
  startedAt?: string | null
  rounds?: Array<{ id: UUID; roundNumber: number; startedAt: string }>
  colourUsers?: Record<string, User | null>
  name?: string
}

export type Space = {
  x: number
  y: number
  spaceType: string
  elements: BoardElement[]
}
export type Position = {
  id: number
  space: Space
  roundNo: number
  time: number
  boardElementId: string
  step: number
}

export type GameBoardResponse = {
  gameId: string
  boardId: string
  height: number
  width: number
  boardName: string
  colourUsers: Partial<Record<Colour, { user: User; playerId: UUID } | null>>
  spaces: Space[]
  ownerId: string
  status: string
  // Current round phase on the backend (UPGRADE | PROGRAMMING | ACTIVATION)
  phase?: string
  latestRoundId: string
}

export type StartRoundResponse = {
  id: UUID
  phase: string
  roundNumber: number
  startedAt: string
  active: boolean
  movements: string[]
  playerMats: string[]
}

export type CheckpointData = {
  id: UUID
  number: number
  x: number
  y: number
}

export type RoundPhaseChangedEvent = {
  type: string
  gameId: string
  roundId: string
  phase: string
  ts: string
}

// Profile Management Types
export type UpdateProfileRequest = {
  displayName?: string
  currentPassword?: string
  newPassword?: string
}

export type UpdateProfileResponse = {
  user: User
  message: string
}

export type DeleteAccountRequest = {
  password: string
  confirmation: string
}

export type DeleteAccountResponse = {
  message: string
}

export type ProfileError = {
  message: string
  field?: string
  code: string
  timestamp: number
}

export type Direction = "NORTH" | "SOUTH" | "EAST" | "WEST"
export type Colour = "BLUE" | "RED" | "GREEN" | "YELLOW" | "PINK" | "PURPLE"
export type ElementType = "player" | "wall" | "conveyor" | "laser" | "energy_cube" | "gear" | "checkpoint" | "reboot_token" | "priority_antenna"



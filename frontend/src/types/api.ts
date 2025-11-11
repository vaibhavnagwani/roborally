import Figure from "@/app/games/pion"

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
  nextCheckpoint?: number // For tracking checkpoint progress (when backend implements it)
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
  type?: string
  number?: number // For checkpoint sequence number
  player?: BoardElement // For gear elements
  wallPositions?: string // For wall elements
  direction?: string // For conveyor belts
  heading?: string // For player elements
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
export type ElementType = "player" | "wall" | "conveyor" | "laser" | "energy_cube" | "gear"


export type BoardElementDto = Omit<BoardElement, "direction" | "wallPositions" | "colour"> & {
  type: ElementType
  direction?: Direction
  wallPositions?: Direction
  colour?: Colour
}


// export interface BoardElementDto {
//   id: string
//   type: "player" | "wall" | "conveyor" | "laser" | "energy_cube" | "gear" | string
//   direction?: "NORTH" | "SOUTH" | "EAST" | "WEST"
//   heading?: "NORTH" | "SOUTH" | "EAST" | "WEST"
//   wallPositions?: "NORTH" | "SOUTH" | "EAST" | "WEST"
//   colour?: "BLUE" | "RED" | "GREEN" | "YELLOW"
//   taken?: boolean
//   player?: BoardElementDto
//   userId?: string
// }

// export interface SpaceDto {
//   x: number
//   y: number
//   spaceType: string
//   elements: BoardElementDto[]
// }



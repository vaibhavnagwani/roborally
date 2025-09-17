export type CreateGameInput = {
  userId: string
  name: string
  width?: number
  height?: number
  numberOfPlayers?: number
}

export type Board = {
  boardName?: string
  width?: number
  height?: number
  players?: Array<{ id?: string; name?: string; color?: string }>
}

export type Game = {
  id: string
  status?: string
  numberOfPlayers?: number
  playerCount?: number
  board?: Board | null
  startedAt?: string | null
}

export async function createUser(): Promise<string> {
  const res = await fetch('/api/user', { method: 'POST' })
  if (!res.ok) throw new Error('Failed to create user')
  return res.json()
}

export async function listGames(): Promise<Game[]> {
  const res = await fetch('/api/games', { cache: 'no-store' })
  if (!res.ok) throw new Error('Failed to list games')
  return res.json()
}

export async function createGame(input: CreateGameInput): Promise<Game> {
  const res = await fetch('/api/games', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: input.userId,
      name: input.name,
      width: input.width ?? 10,
      height: input.height ?? 10,
      numberOfPlayers: input.numberOfPlayers ?? 4,
    }),
  })
  if (!res.ok) throw new Error('Failed to create game')
  return res.json()
}


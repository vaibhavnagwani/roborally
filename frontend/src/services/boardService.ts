import { http } from './http'
import type { GameBoardResponse, Board, BoardElement, BoardPlayer, User } from '@/types/api'

export const boardService = {
  getBoard: async (input: { gameId: string }): Promise<Board> => {
    const res = await http.get<GameBoardResponse>('/api/board/game_board', {
      headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
    })
    const resp = res.data

    const elements: BoardElement[] = (resp.elements || []).map(e => ({
      id: e.id,
      colour: e.colour,
      name: e.name,
      userId: e.userId ?? null,
    }))

    const players: BoardPlayer[] = (resp.elements || []).map(e => {
      const user: User | undefined = e.userId ? { id: e.userId, username: '', nickName: e.name ?? '' } : undefined
      return {
        id: e.boardElementId ?? e.id,
        name: e.name ?? '',
        color: e.colour ?? '',
        user: user ?? undefined,
      }
    })

    const board: Board = {
      id: resp.boardId,
      boardName: resp.boardName,
      width: resp.width,
      height: resp.height,
      players: players.length ? players : undefined,
      elements: elements.length ? elements : undefined,
      current: null,
      positions: resp.positions ?? undefined,
      ownerId: resp.ownerId ?? undefined,
      status: resp.status ?? undefined,
    }

    return board
  },
}

export type { GameBoardResponse }
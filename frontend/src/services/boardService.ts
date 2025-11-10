import { http } from './http'
import type { GameBoardResponse, Board, BoardPlayer, Position } from '@/types/api'

export const boardService = {
  // --- existing main board loader ---
  getBoard: async (input: { gameId: string }): Promise<Board> => {

    const res = await http.get<GameBoardResponse>('/api/board/game_board', {
      headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
    })
    const resp = res.data


    let latestPositions: Position[] = []
    try {
      const posRes = await http.get<Position[]>('/api/board/latest_player_position', {
        headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
      })
      latestPositions = posRes.data
    } catch (err) {
      console.warn('⚠️ Failed to fetch latest player positions:', err)
    }

    const players: BoardPlayer[] = []
    Object.entries(resp.colourUsers || {}).map(([color, user]) => {
      if (user) {
        const player: BoardPlayer = {
          id: '',
          user: user,
          name: user.nickName,
          color: color,
        }
        players.push(player)
      }
    })

    const board: Board = {
      id: resp.boardId,
      boardName: resp.boardName,
      width: resp.width,
      height: resp.height,
      players: players.length ? players : undefined,
      current: null,
      ownerId: resp.ownerId ?? undefined,
      status: resp.status ?? undefined,
      latestRoundId: resp.latestRoundId ?? undefined,
      spaces: resp.spaces ?? undefined,
      positions: latestPositions.length ? latestPositions : undefined, // ⬅️ attach live positions here
    }

    return board
  },
}

export type { GameBoardResponse }

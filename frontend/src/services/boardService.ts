import { http } from './http'
import type { GameBoardResponse, Board, BoardPlayer } from '@/types/api'

/*
  Author: Nathan Ferreira, s243231
*/
export const boardService = {
  // --- existing main board loader ---
  getBoard: async (input: { gameId: string }): Promise<Board> => {

    const res = await http.get<GameBoardResponse>('/api/board/game_board', {
      headers: { 'Cache-Control': 'no-cache', gameId: input.gameId }
    })
    const resp = res.data

    const players: BoardPlayer[] = []
    Object.entries(resp.colourUsers || {}).map(([color, info]) => {
      if (info) {
        const player: BoardPlayer = {
          id: info.playerId,
          user: info.user,
          name: info.user.nickName,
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
      phase: resp.roundPhase ?? 'PROGRAMMING',
      latestRoundId: resp.latestRoundId ?? undefined,
      spaces: resp.spaces ?? undefined
    }

    return board
  },
}

export type { GameBoardResponse }

import { http } from './http'
import type { GameBoardResponse, Board, BoardElement, BoardPlayer, User, CheckpointData } from '@/types/api'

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
      type: e.type,
      number: e.number,
    }))

    const players: BoardPlayer[] = (resp.elements || [])
      .filter(e => e.type === 'player')
      .map(e => {
      const user: User | undefined = e.userId ? { id: e.userId, username: '', nickName: e.name ?? '' } : undefined
      return {
        id: e.boardElementId ?? e.id,
        name: e.name ?? '',
        color: e.colour ?? '',
        user: user ?? undefined,
        heading: e.heading ?? undefined,
      }
      })

    // Parse checkpoint data
    const checkpoints: CheckpointData[] = []
    const checkpointElements = elements.filter(e => e.type === 'checkpoint')
    
    for (const checkpoint of checkpointElements) {
      if (checkpoint.number !== undefined) {
        // Find position for this checkpoint
        const position = resp.positions?.find(p => p.boardElementId === checkpoint.id)
        if (position) {
          checkpoints.push({
            id: checkpoint.id,
            number: checkpoint.number,
            x: position.space.x,
            y: position.space.y,
          })
        }
      }
    }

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
      checkpoints: checkpoints.length ? checkpoints : undefined,
      latestRoundId: resp.latestRoundId ?? undefined,
    }

    return board
  },
}

export type { GameBoardResponse }
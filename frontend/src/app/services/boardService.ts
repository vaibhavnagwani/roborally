import type { GameBoardResponse } from "@/types/api"

export const boardService = {
  async getBoard({ gameId }: { gameId: string }): Promise<GameBoardResponse> {
    const res = await fetch(`/api/board/game_board?gameId=${gameId}`, {
      cache: "no-store",
    })

    if (!res.ok) {
      throw new Error(`Failed to fetch board for gameId ${gameId}: ${res.statusText}`)
    }

    const data = (await res.json()) as GameBoardResponse
    return data
  },
}
"use client"

import { type HandCard } from "../../mocks/cards"

interface ExecuteButtonProps {
  activePlayerId: string | null
  playerHand: HandCard[]
  onExecute: () => void
}

export default function ExecuteButton({ activePlayerId, playerHand, onExecute }: ExecuteButtonProps) {
  const selectedCount = playerHand.filter(card => card.selected).length
  const isDisabled = !activePlayerId || selectedCount === 0

  return (
    <div className="text-center">
      <button 
        className="btn btn-robot btn-xl"
        onClick={onExecute}
        disabled={isDisabled}
      >
        Execute Programming Cards
      </button>
    </div>
  )
}

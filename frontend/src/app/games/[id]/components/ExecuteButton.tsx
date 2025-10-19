"use client"

import { type HandCard } from "@/types/cards"

interface ExecuteButtonProps {
  playerHand: HandCard[]
  onExecute: () => void
}

export default function ExecuteButton({ playerHand, onExecute }: ExecuteButtonProps) {
  // Check if any player has selected cards
  const totalSelectedCards = playerHand.filter(card => card.selected).length

  const isDisabled = totalSelectedCards === 0

  // Unique color for execute button (distinct from player colors)
  const executeColor = "var(--color-accent-teal)"

  return (
    <div className="text-center">
      <button
        className="btn btn-xl"
        onClick={onExecute}
        disabled={isDisabled}
        style={{
          background: executeColor,
          color: "black",
          fontWeight: 700,
          borderRadius: "8px",
          boxShadow: "0 0 8px 2px rgba(255,140,0,0.3)",
          opacity: isDisabled ? 0.5 : 1,
          cursor: isDisabled ? "not-allowed" : "pointer"
        }}
      >
        Confirm Cards
      </button>
    </div>
  )
}

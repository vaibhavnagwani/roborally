"use client"

/*
  Authors:
  Oscar Cronvall, s252241
  Nathan Ferreira, s243231
*/
import { type HandCard } from "@/types/cards"

interface ExecuteButtonProps {
  registerSlots: (HandCard | null)[]
  onExecute: () => void
}

export default function ExecuteButton({ registerSlots, onExecute }: ExecuteButtonProps) {
  // Check if any cards are placed in register slots
  const totalSelectedCards = registerSlots.filter(slot => slot !== null).length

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

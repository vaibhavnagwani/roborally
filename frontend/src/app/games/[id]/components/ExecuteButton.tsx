"use client"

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
    <button
      className="btn"
      onClick={onExecute}
      disabled={isDisabled}
      style={{
        width: "100%",
        background: executeColor,
        color: "var(--color-text-inverse)",
        fontWeight: "var(--font-weight-bold)",
        borderRadius: "var(--radius-md)",
        boxShadow: "0 0 8px 2px rgba(255,140,0,0.3)",
        opacity: isDisabled ? 0.5 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-2)",
        padding: "var(--space-3) var(--space-4)",
        fontSize: "var(--text-base)",
      }}
    >
      <span>✓</span>
      Confirm Cards
    </button>
  )
}

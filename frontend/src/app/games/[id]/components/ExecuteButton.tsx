"use client"

import { type HandCard } from "@/types/cards"
import { Player } from "../../manipulate_"

interface ExecuteButtonProps {
  players: Player[]
  playerHands: Record<string, HandCard[]>
  onExecute: () => void
}

export default function ExecuteButton({ players, playerHands, onExecute }: ExecuteButtonProps) {
  // Check if any player has selected cards
  const totalSelectedCards = players.reduce((total, player) => {
    const hand = playerHands[player.id] || []
    return total + hand.filter(card => card.selected).length
  }, 0)
  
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
        Execute All Players Programming
      </button>
      {totalSelectedCards > 0 && (
        <div style={{
          marginTop: "var(--space-2)",
          fontSize: "14px",
          color: "var(--color-text-secondary)"
        }}>
          Will execute 15 total actions (5 per player)
        </div>
      )}
    </div>
  )
}

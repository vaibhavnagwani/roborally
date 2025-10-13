"use client"

import { BoardPlayer } from "@/types/api"

interface PlayerSelectorProps {
  players: BoardPlayer[]
  activePlayerId: string | null
  onPlayerSelect: (playerId: string) => void
}

export default function PlayerSelector({ players, activePlayerId, onPlayerSelect }: PlayerSelectorProps) {
  // Unique colors for each player from styleguide
  const playerColors = [
    "var(--color-accent-blue)",
    "var(--color-accent-green)",
    "var(--color-accent-yellow)",
    "var(--color-accent-teal)",
  ]

  const playerBtnClasses = [
    "btn btn-primary",
    "btn btn-success",
    "btn btn-warning",
    "btn btn-error",
    "btn btn-secondary"
  ]

  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white"
    if (bg.includes("yellow") || bg.includes("orange") || bg.includes("teal")) return "black"
    return "white"
  }

  return (
    <div style={{ marginBottom: "var(--space-6)", display: "flex", gap: "10px" }}>
      {players.map((p, idx) => {
        const color = playerColors[idx % playerColors.length]
        return (
          <button
            key={p.id}
            onClick={() => onPlayerSelect(p.id)}
            className={playerBtnClasses[idx % playerBtnClasses.length] + (activePlayerId === p.id ? "" : " btn-outline")}
            style={{
              background: color,
              color: getTextColor(color),
              fontWeight: 600,
              opacity: activePlayerId === p.id ? 1 : 0.7,
            }}
          >
            Player {p.id}
          </button>
        )
      })}
    </div>
  )
}

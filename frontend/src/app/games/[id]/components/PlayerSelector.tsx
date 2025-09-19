"use client"

import { Player } from "../../manipulate_"

interface PlayerSelectorProps {
  players: Player[]
  activePlayerId: string | null
  onPlayerSelect: (playerId: string) => void
}

export default function PlayerSelector({ players, activePlayerId, onPlayerSelect }: PlayerSelectorProps) {
  return (
    <div style={{ marginBottom: "var(--space-6)", display: "flex", gap: "10px" }}>
      {players.map(p => (
        <button
          key={p.id}
          onClick={() => onPlayerSelect(p.id)}
          className="btn"
          style={{
            background: activePlayerId === p.id ? "var(--color-accent-blue)" : "var(--color-bg-secondary)",
            color: "white",
            padding: "10px",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Player {p.id}
        </button>
      ))}
    </div>
  )
}

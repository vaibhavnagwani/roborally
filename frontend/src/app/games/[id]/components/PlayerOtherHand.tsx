"use client"

import { BoardPlayer, Colour } from "@/types/api"

const playerColors: Record<Colour, string> = {
  BLUE: "var(--color-accent-blue)",
  GREEN: "var(--color-accent-green)",
  YELLOW: "var(--color-accent-yellow)",
  RED: "var(--color-accent-red)",
  PINK: "var(--color-accent-pink)",
  PURPLE: "var(--color-accent-purple)",
}

export default function PlayerOtherHand({
  players,
  activePlayer,
}: {
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
}) {
  const others = players.filter(p => p.id !== activePlayer?.id)

  if (others.length === 0) return null

  return (
    <div className="card" style={{ marginBottom: "2rem" }}>
      <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
        Take a peek…
      </h2>

      <div style={{ display: "flex", gap: "2rem", overflowX: "auto" }}>
        {others.map(player => {
          const color = playerColors[player.color as Colour]  // ✅ works, same as your original

          return (
            <div key={player.id}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  marginBottom: "0.75rem",
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: color,
                  }}
                />
                <span>{player.name}</span>
              </div>

              <div style={{ display: "flex", gap: "0.75rem" }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div
                    key={i}
                    style={{
                      width: 120,
                      height: 160,
                      borderRadius: 12,
                      border: `2px dashed ${color}`,
                      opacity: 0.6,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 24,
                    }}
                  >
                    ?
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

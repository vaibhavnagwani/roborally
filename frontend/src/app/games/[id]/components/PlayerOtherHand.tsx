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

interface PlayerOtherHandProps {
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
}

export default function PlayerOtherHand({ players, activePlayer }: PlayerOtherHandProps) {
  const otherPlayers = players.filter(p => p.id !== activePlayer?.id)

  if (otherPlayers.length === 0) return null

  const isSingleOpponent = otherPlayers.length === 1

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3
        className="text-semibold"
        style={{
          marginBottom: isSingleOpponent ? "var(--space-6)" : "var(--space-5)",
          textAlign: "center",
          fontSize: isSingleOpponent ? "2rem" : "1.75rem",
          color: "var(--color-text-primary)",
        }}
      >
        {isSingleOpponent ? "Take a peek..." : "Take a peek on the others!"}
      </h3>

      <div
        style={{
          display: "flex",
          gap: isSingleOpponent ? "0" : "var(--space-10)",
          justifyContent: "center",
          alignItems: "flex-start",
          overflowX: "auto",
          paddingBottom: "var(--space-4)",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
        className="hide-scrollbar"
      >
        {otherPlayers.map((player) => {
          const color = playerColors[player.color as Colour]

          return (
            <div
              key={player.id}
              style={{
                flexShrink: 0,
                width: isSingleOpponent ? "500px" : "480px",
                maxWidth: "90vw",
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  marginBottom: "var(--space-4)",
                  fontWeight: 600,
                  fontSize: "1.25rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "1rem",
                }}
              >
                <div style={{ width: 18, height: 18, borderRadius: "50%", backgroundColor: color }} />
                <span>{player.name}</span>
              </div>

              <div style={{ display: "flex", gap: "var(--space-1)", justifyContent: "center" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="card card-elevated"
                    style={{
                      width: "120px",
                      height: "160px",
                      position: "relative",
                      backgroundColor: "var(--color-bg-secondary)",
                      border: `2px dashed ${color}40`,
                      borderRadius: "12px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: 0.55,
                      boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "0.75rem",
                        left: "0.75rem",
                        width: "28px",
                        height: "28px",
                        backgroundColor: color,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "var(--color-text-inverse)",
                        border: "3px solid var(--color-bg-primary)",
                      }}
                    >
                      {i}
                    </div>

                    <div style={{ fontSize: "14px", color: "var(--color-text-secondary)", fontStyle: "italic" }}>
                      ...
                    </div>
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
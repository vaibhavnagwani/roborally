"use client"

import { HandCard } from "@/types/cards"
import { BoardPlayer, Colour } from "@/types/api"

interface PlayerOtherHandProps {
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
  hands: Record<string, HandCard[]>
}

export default function PlayerOtherHand({
  players,
  activePlayer,
  hands,
}: PlayerOtherHandProps) {

  if (!activePlayer) return null

  // Same color palette
  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  const otherPlayers = players.filter((p) => p.id !== activePlayer.id)

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)" }}>
        Other Players' Hands
      </h3>

      {otherPlayers.map((player) => {
        const color = playerColors[player.color as keyof typeof playerColors]
        const hand = hands[player.id] || []

        return (
          <div key={player.id} style={{ marginBottom: "var(--space-6)" }}>
            <h4
              className="text-semibold"
              style={{ color, marginBottom: "var(--space-2)" }}
            >
              {player.name}
            </h4>

            <div
              style={{
                display: "flex",
                flexWrap: "nowrap",
                gap: "var(--space-2)",
                overflowX: "auto",
                paddingBottom: "var(--space-2)",
              }}
            >
              {hand.length === 0 ? (
                <div style={{ color: "var(--color-text-secondary)" }}>
                  Still choosing...
                </div>
              ) : (
                hand.map((card) => (
                  <div
                    key={card.id}
                    className="card card-elevated"
                    style={{
                      height: "100px",
                      flex: "0 0 auto",
                      minHeight: "150px",
                      minWidth: "140px",
                      position: "relative",
                      backgroundColor: "var(--color-bg-card)",
                      border: `2px solid ${color}`,
                      borderRadius: "8px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "var(--space-1)",
                      textAlign: "center",
                      opacity: 0.4, // FADED LOOK
                      userSelect: "none",
                      cursor: "default",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "32px",
                        marginBottom: "4px",
                      }}
                    >
                      {card.icon}
                    </div>

                    <h4
                      className="text-xs text-primary text-center"
                      style={{
                        margin: 0,
                        fontWeight: "var(--font-weight-semibold)",
                        fontSize: "16px",
                        lineHeight: "1.2",
                      }}
                    >
                      {card.name}
                    </h4>
                  </div>
                ))
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

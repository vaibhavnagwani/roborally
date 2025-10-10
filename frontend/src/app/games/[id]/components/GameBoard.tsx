"use client"

import { Board, BoardPlayer } from "@/types/api"

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
}

export default function GameBoard({ board, players }: GameBoardProps) {
  const rows = board.height ?? 10
  const cols = board.width ?? 10

  // Unique colors for each player from styleguide
  const playerColors = {
    'BLUE': "var(--color-accent-blue)",
    'GREEN': "var(--color-accent-green)",
    'YELLOW': "var(--color-accent-yellow)",
    'TEAL': "var(--color-accent-teal)",
    'RED': "var(--color-accent-red)",
  }

  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white"
    if (bg.includes("yellow") || bg.includes("orange") || bg.includes("teal")) return "black"
    return "white"
  }

  const getRotation = (orientation: number) => {
    const rotationMap = ["rotate(180deg)", "rotate(90deg)", "rotate(0deg)", "rotate(-90deg)"]
    return rotationMap[orientation] || "rotate(0deg)"
  }

  return (
    <div className="flex flex-center" style={{ marginBottom: "var(--space-8)" }}>
      <div className="card card-metallic" style={{ padding: "var(--space-2)" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 65px)`,
          gridTemplateRows: `repeat(${rows}, 65px)`,
          gap: "2px",
          backgroundColor: "var(--color-bg-primary)",
          padding: "var(--space-2)",
          borderRadius: "var(--radius-md)",
          border: "2px solid var(--color-border-accent)",
        }}>
          {[...Array(rows * cols)].map((_val, index) => {
            const x = index % cols
            const y = Math.floor(index / cols)

            const playerHere = players.find(
              p => p.pion?.position[0] === x && p.pion?.position[1] === y
            )

            const robotColor = playerHere
              ? (playerColors[(playerHere.color ?? "BLUE") as keyof typeof playerColors] ?? "var(--color-accent-blue)")
              : "var(--color-bg-secondary)"
            const robotBorder = playerHere ? `2px solid ${robotColor}` : "1px solid var(--color-border)"

            return (
              <div
                key={index}
                className="card"
                style={{
                  width: 65,
                  height: 65,
                  padding: "var(--space-1)",
                  backgroundColor: playerHere ? robotColor : "var(--color-bg-secondary)",
                  border: robotBorder,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all var(--transition-base)",
                  boxShadow: playerHere ? "var(--shadow-glow)" : "var(--shadow-sm)",
                }}
              >
                {playerHere && playerHere.pion && (
                  <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation) }}>
                    <polygon points="16,4 28,28 4,28" fill={robotColor} stroke={getTextColor(robotColor)} strokeWidth="4" />
                  </svg>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

"use client"

import Board from "../../board"
import Antenna from "../../antenna"

import { Player } from "../../manipulate_"

interface GameBoardProps {
  board: Board
  players: Player[]
  antenna: Antenna
}

export default function GameBoard({ board, players, antenna }: GameBoardProps) {
  const rows = board.boardSpace[1]
  const cols = board.boardSpace[0]

  // Unique colors for each player from styleguide
  const playerColors = [
    "var(--color-accent-blue)",
    "var(--color-accent-green)",
    "var(--color-accent-yellow)",
    "var(--color-accent-teal)",
  ]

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
  const [antennaX, antennaY] = antenna.getPosition()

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
              p => p.pion.position[0] === x && p.pion.position[1] === y
            )

            const isAntennaHere = x === antennaX && y === antennaY

            const colorIdx = playerHere ? parseInt(playerHere.id, 10) - 1 : 0
            const robotColor = playerHere ? playerColors[colorIdx % playerColors.length] : "var(--color-bg-secondary)"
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
                {playerHere && (
                  <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation) }}>
                    <polygon points="16,4 28,28 4,28" fill={robotColor} stroke={getTextColor(robotColor)} strokeWidth="4" />
                  </svg>
                )}

                {isAntennaHere && (
                    <svg width="28" height="28">
                      <circle cx="14" cy="14" r="12" fill="red" stroke="white" strokeWidth="3" />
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

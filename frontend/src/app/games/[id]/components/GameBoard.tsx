"use client"

import { Board, BoardPlayer, Checkpoint } from "@/types/api"

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
  checkpoints: Checkpoint[]
  visitedCheckpoints: Record<string, number[]>
}

export default function GameBoard({ board, players, checkpoints, visitedCheckpoints }: GameBoardProps) {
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

            const checkpointHere = checkpoints.find(
              c => c.position[0] === x && c.position[1] === y
            )

            const robotColor = playerHere
              ? (playerColors[(playerHere.color ?? "BLUE") as keyof typeof playerColors] ?? "var(--color-accent-blue)")
              : "var(--color-bg-secondary)"
            const robotBorder = playerHere ? `2px solid ${robotColor}` : "1px solid var(--color-border)"
            
            // Check if any player has visited this checkpoint
            const isCheckpointVisited = checkpointHere && Object.values(visitedCheckpoints).some(
              playerCheckpoints => playerCheckpoints.includes(checkpointHere.number)
            )
            
            const checkpointColor = checkpointHere 
              ? (isCheckpointVisited ? "var(--color-accent-green)" : "var(--color-accent-yellow)")
              : "var(--color-bg-secondary)"
            const checkpointBorder = checkpointHere ? `2px solid ${checkpointColor}` : "1px solid var(--color-border)"

            return (
              <div
                key={index}
                className="card"
                style={{
                  width: 65,
                  height: 65,
                  padding: "var(--space-1)",
                  backgroundColor: playerHere ? robotColor : (checkpointHere ? checkpointColor : "var(--color-bg-secondary)"),
                  border: playerHere ? robotBorder : checkpointBorder,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all var(--transition-base)",
                  boxShadow: playerHere ? "var(--shadow-glow)" : (checkpointHere ? "var(--shadow-glow)" : "var(--shadow-sm)"),
                  position: "relative",
                }}
              >
                {checkpointHere && (
                  <svg width="48" height="48" style={{ position: "absolute", zIndex: 1 }}>
                    {/* Flag pole */}
                    <line x1="12" y1="4" x2="12" y2="44" stroke="var(--color-text-primary)" strokeWidth="2" />
                    {/* Flag */}
                    <polygon points="12,4 28,10 12,16" fill={checkpointColor} stroke="var(--color-text-primary)" strokeWidth="2" />
                    {/* Number */}
                    <text x="38" y="16" fontSize="20" fill="var(--color-text-primary)" fontWeight="bold" textAnchor="middle">
                      {checkpointHere.number}
                    </text>
                  </svg>
                )}
                {playerHere && playerHere.pion && (
                  <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation), position: "absolute", zIndex: 2 }}>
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

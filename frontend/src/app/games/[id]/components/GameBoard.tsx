"use client"

import { Board, BoardPlayer, CheckpointData } from "@/types/api"

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
}

export default function GameBoard({ board, players }: GameBoardProps) {
  const rows = board?.height ?? 10
  const cols = board?.width ?? 10
  const checkpoints = board?.checkpoints ?? []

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

  // Helper function to get checkpoint at a position
  const getCheckpointAt = (x: number, y: number): CheckpointData | undefined => {
    return checkpoints.find(cp => cp.x === x && cp.y === y)
  }

  // Helper function to determine if a checkpoint is visited by a player
  const isCheckpointVisited = (checkpoint: CheckpointData, player: BoardPlayer): boolean => {
    // For now, assume all checkpoints are unvisited until backend implements tracking
    // When backend adds nextCheckpoint field, compare: player.nextCheckpoint > checkpoint.number
    return false
  }

  // Helper function to get checkpoint background color
  const getCheckpointColor = (checkpoint: CheckpointData, playerHere?: BoardPlayer): string => {
    if (!playerHere) {
      return "var(--color-accent-yellow)" // Gold for unvisited
    }
    
    const isVisited = isCheckpointVisited(checkpoint, playerHere)
    return isVisited ? "var(--color-accent-green)" : "var(--color-accent-yellow)"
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

            const checkpointHere = getCheckpointAt(x, y)

            // Determine background color - checkpoint takes precedence over player
            let backgroundColor = "var(--color-bg-secondary)"
            if (checkpointHere) {
              backgroundColor = getCheckpointColor(checkpointHere, playerHere)
            } else if (playerHere) {
              backgroundColor = playerColors[(playerHere.color ?? "BLUE") as keyof typeof playerColors] ?? "var(--color-accent-blue)"
            }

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
                  backgroundColor: backgroundColor,
                  border: robotBorder,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all var(--transition-base)",
                  boxShadow: playerHere ? "var(--shadow-glow)" : "var(--shadow-sm)",
                  position: "relative",
                }}
              >
                {/* Checkpoint rendering */}
                {checkpointHere && (
                  <div style={{
                    position: "absolute",
                    top: "2px",
                    left: "2px",
                    right: "2px",
                    bottom: "2px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "32px",
                    fontWeight: "bold",
                    color: "var(--color-text-primary)",
                    textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                  }}>
                    <div style={{ fontSize: "20px", marginBottom: "1px" }}>🚩</div>
                    <div style={{ fontSize: "16px" }}>{checkpointHere.number}</div>
                  </div>
                )}
                
                {/* Player robot rendering */}
                {playerHere && playerHere.pion && (
                  <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation), zIndex: 10 }}>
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

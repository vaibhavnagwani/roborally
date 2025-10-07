"use client"

import { BoardPlayer } from "@/types/api"

interface RobotControlsProps {
  activePlayer: BoardPlayer | null
  onMove: (playerId: string) => void
  onRotate: (playerId: string) => void
}

export default function RobotControls({ activePlayer, onMove, onRotate }: RobotControlsProps) {
  if (!activePlayer) return null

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

  const playerIdx = parseInt(activePlayer.id, 10) - 1
  const color = playerColors[playerIdx % playerColors.length]
  const textColor = getTextColor(color)
  const btnClass = playerBtnClasses[playerIdx % playerBtnClasses.length]

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color }}>
        Robot Controls (Player {activePlayer.id})
      </h3>
      <div className="grid grid-2 gap-medium">
        <button
          onClick={() => onMove(activePlayer.id)}
          className={`${btnClass} btn-lg`}
          style={{ background: color, color: textColor, fontWeight: 600 }}
        >
          Move Forward
        </button>
        <button
          onClick={() => onRotate(activePlayer.id)}
          className={`${btnClass} btn-lg`}
          style={{ background: color, color: textColor, fontWeight: 600 }}
        >
          Rotate Right
        </button>
      </div>
    </div>
  )
}

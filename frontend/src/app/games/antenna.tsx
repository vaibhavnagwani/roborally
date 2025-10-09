"use client"

import { defaultGameVariable } from "./manipulate_"
import type { Player } from "./players"

export default class Antenna {
  id: string
  position: [number, number]
  boardSpace: [number, number]

  constructor(id: string, boardSpace: [number, number] = defaultGameVariable.boardSpace) {
    this.id = id
    this.boardSpace = boardSpace
    this.position = this.generateRandomPosition()
  }

  private generateRandomPosition(): [number, number] {
    const [maxX, maxY] = this.boardSpace
    const x = Math.floor(Math.random() * maxX)
    const y = Math.floor(Math.random() * maxY)
    return [x, y]
  }

  getPosition(): [number, number] {
    return this.position
  }

  // placeholder for future distance logic
  calibrateSequence(players: Player[]): void {
    console.log("🛰️ Calibrate sequence triggered for antenna:", this.id)
    console.log("Players available:", players.length)
  }
}
export function CalibrateButton({
  antenna,
  players,
  activePlayerId,
}: {
  antenna: Antenna
  players: Player[]
  activePlayerId: string | null
}) {
  if (!activePlayerId) return null

  const playerIdx = parseInt(activePlayerId, 10) - 1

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
    "btn btn-secondary",
  ]

  const color = playerColors[playerIdx % playerColors.length]
  const btnClass = playerBtnClasses[playerIdx % playerBtnClasses.length]
  const textColor =
    color.includes("yellow") || color.includes("orange") || color.includes("teal")
      ? "black"
      : "white"

  const handleClick = () => {
    antenna.calibrateSequence(players)
  }

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color }}>
        Antenna Calibration (Player {activePlayerId})
      </h3>
      <div className="grid grid-1 gap-medium">
        <button
          onClick={handleClick}
          className={`${btnClass} btn-lg`}
          style={{ background: color, color: textColor, fontWeight: 600 }}
        >
          Calibrate Sequence
        </button>
      </div>
    </div>
  )
}

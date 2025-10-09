"use client"
import { useState } from "react"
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

  private getDistanceToPlayer(player: Player): number {
    const [ax, ay] = this.position
    const [px, py] = player.pion.position
    const dx = ax - px
    const dy = ay - py
    return Math.sqrt(dx * dx + dy * dy)
  }

  calibrateSequence(players: Player[]): { id: string; distance: number }[] {
    return players.map((player) => ({
      id: player.id,
      distance: this.getDistanceToPlayer(player),
    }))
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
  const [results, setResults] = useState<{ id: string; distance: number }[]>([])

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
    const distances = antenna.calibrateSequence(players)
    setResults(distances)
  }

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3
        className="text-semibold"
        style={{ marginBottom: "var(--space-4)", color }}
      >
        Sequence:
      </h3>
  
      {results.length > 0 ? (
        <p
            className="text-semibold"
            style={{
            marginBottom: "var(--space-4)",
            color: "white",
            textAlign: "center",
            fontSize: "1.5rem",
            fontWeight: 600,
            }}
        >
        {[...results]
          .sort((a, b) => a.distance - b.distance)
          .map(
            (r, i, arr) =>
              `Player ${r.id} ${
                i < arr.length - 1 ? " → " : ""
              }`
          )
          .join("")}
        </p>
        ) : (
            <p style={{ opacity: 0.7, marginBottom: "var(--space-4)" }}>
            No calibration yet.
            </p>
        )}
  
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

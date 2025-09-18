"use client"

import { Player } from "../../manipulate_"

interface RobotControlsProps {
  activePlayer: Player | null
  onMove: (playerId: string) => void
  onRotate: (playerId: string) => void
}

export default function RobotControls({ activePlayer, onMove, onRotate }: RobotControlsProps) {
  if (!activePlayer) return null

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
        Robot Controls (Player {activePlayer.id})
      </h3>
      <div className="grid grid-2 gap-medium">
        <button
          onClick={() => onMove(activePlayer.id)}
          className="btn btn-primary btn-lg"
        >
          Move Forward
        </button>
        <button
          onClick={() => onRotate(activePlayer.id)}
          className="btn btn-secondary btn-lg"
        >
          Rotate Right
        </button>
      </div>
    </div>
  )
}

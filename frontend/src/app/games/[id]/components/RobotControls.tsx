"use client"

import { BoardPlayer, Colour } from "@/types/api"

/*
  Authors: 
  Oscar Cronvall, s252241
  Nathan Ferreira, s243231
*/

interface RobotControlsProps {
  activePlayer: BoardPlayer | null
  onMove: (playerId: string) => void
  onRotate: (playerId: string) => void
}

export default function RobotControls({ activePlayer, onMove, onRotate }: RobotControlsProps) {
  if (!activePlayer) return null

  // Unique colors for each player from styleguide
  const playerColors: Record<Colour, string> = {
    'BLUE': "var(--color-accent-blue)",
    'GREEN': "var(--color-accent-green)",
    'YELLOW': "var(--color-accent-yellow)",
    'RED': "var(--color-accent-red)",
    'PINK': "var(--color-accent-pink)",
    'PURPLE': "var(--color-accent-purple)",
  }

  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white"
    if (bg.includes("yellow") || bg.includes("orange")) return "black"
    return "white"
  }

  const color = playerColors[activePlayer.color as keyof typeof playerColors]
  const textColor = getTextColor(color)

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color }}>
        Robot Controls
      </h3>
      <div className="grid grid-2 gap-medium">
        <button
          onClick={() => onMove(activePlayer.id)}
          className='btn btn-secondary btn-lg'
          style={{ background: color, color: textColor, fontWeight: 600 }}
        >
          Move Forward
        </button>
        <button
          onClick={() => onRotate(activePlayer.id)}
          className='btn btn-secondary btn-lg'
          style={{ background: color, color: textColor, fontWeight: 600 }}
        >
          Rotate Right
        </button>
      </div>
    </div >
  )
}

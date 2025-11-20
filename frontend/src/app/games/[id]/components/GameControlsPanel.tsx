"use client"

import { ExecuteButton } from "./"
import { type HandCard } from "@/types/cards"

interface GameControlsPanelProps {
  currentPhase: string | null
  gameStatus: string | undefined
  registerSlots: (HandCard | null)[]
  onExecute: () => void
  onStartNextRound: () => void
  onEndGame: () => void
  isHost: boolean
  displayCards: boolean
}

export default function GameControlsPanel({
  currentPhase,
  gameStatus,
  registerSlots,
  onExecute,
  onStartNextRound,
  onEndGame,
  isHost,
  displayCards,
}: GameControlsPanelProps) {
  const isProgramming = currentPhase === "PROGRAMMING"
  const showPhase = currentPhase && gameStatus === "IN_PROGRESS"

  return (
    <div
      className="card"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-4)",
        minWidth: "280px",
        maxWidth: "320px",
      }}
    >
      {/* Current Phase Indicator */}
      {showPhase && (
        <div>
          <div
            style={{
              fontSize: "var(--text-sm)",
              fontWeight: "var(--font-weight-semibold)",
              color: "var(--color-text-secondary)",
              marginBottom: "var(--space-2)",
            }}
          >
            Current Phase
          </div>
          <div
            style={{
              padding: "var(--space-3) var(--space-4)",
              borderRadius: "var(--radius-md)",
              background: isProgramming
                ? "rgba(102, 126, 234, 0.1)"
                : "rgba(118, 75, 162, 0.1)",
              border: isProgramming
                ? "2px solid rgba(102, 126, 234, 0.3)"
                : "2px solid rgba(118, 75, 162, 0.3)",
              textAlign: "center",
              fontSize: "var(--text-base)",
              fontWeight: "var(--font-weight-semibold)",
              color: isProgramming ? "#667eea" : "#764ba2",
            }}
          >
            {currentPhase}
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
        }}
      >
        {/* Confirm Cards Button */}
        {displayCards && (
          <div style={{ width: "100%" }}>
            <ExecuteButton registerSlots={registerSlots} onExecute={onExecute} />
          </div>
        )}

        {/* Start Next Round Button - for host only */}
        {isHost && gameStatus === "IN_PROGRESS" && (
          <button
            className="btn btn-secondary"
            onClick={onStartNextRound}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-2)",
            }}
          >
            <span>▶</span>
            Start Next Round
          </button>
        )}

        {/* View Other Players Button - placeholder */}
        {gameStatus === "IN_PROGRESS" && (
          <button
            className="btn btn-secondary"
            onClick={() => {
              // Placeholder - functionality to be implemented
              console.log("View Other Players clicked")
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-2)",
            }}
          >
            <span>👁</span>
            View Other Players
          </button>
        )}

        {/* End Game Button - for host only */}
        {isHost && (
          <button
            className="btn btn-error"
            onClick={() => {
              const confirmed = confirm(
                "Are you sure you want to end this game? This action cannot be undone."
              )
              if (confirmed) {
                onEndGame()
              }
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-2)",
            }}
          >
            <span>×</span>
            End Game
          </button>
        )}
      </div>
    </div>
  )
}


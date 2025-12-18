
"use client"

import { Board, UserSession } from "@/types/api"
import type { HandCard } from "@/services/cardService"

/**
 * Authors:
 * Oscar Cronvall, s252241
 */

interface PhasePanelProps {
  phase: string | null
  gameStatus: string | undefined
  board: Board
  user: UserSession | null
  gameId: string
  registerSlots: (HandCard | null)[]
  players: Array<unknown>
  onExecute: () => void
  onStartNextRound: (gameId: string) => void
  onEndGame: () => void
  onReplayMoves: () => void
  programmingTimerRemaining: number | null
  timerActive: boolean
}

export default function PhasePanel({
  phase,
  gameStatus,
  board,
  user,
  gameId,
  registerSlots,
  players,
  onExecute,
  onStartNextRound,
  onEndGame,
  onReplayMoves,
  programmingTimerRemaining,
  timerActive,
}: PhasePanelProps) {
  const isHost = user && board && user.user.id === board.ownerId
  const isInProgress = gameStatus === "IN_PROGRESS"
  
  // If the game is in progress but phase is not yet known, assume PROGRAMMING as a safe default.
  const effectivePhase = phase || (isInProgress ? "PROGRAMMING" : null)
  const isProgramming = effectivePhase === "PROGRAMMING"
  
  const totalSelectedCards = registerSlots.filter(slot => slot !== null).length
  const canConfirmCards = totalSelectedCards > 0 && isProgramming

  return (
    <div className="card" style={{ 
      height: "fit-content",
      minWidth: "280px",
      display: "flex",
      flexDirection: "column",
      gap: "var(--space-4)"
    }}>
      <h3 className="text-semibold" style={{ marginBottom: 0 }}>
        Current Phase
      </h3>
      
      {/* Phase Display */}
      {effectivePhase && isInProgress ? (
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
            fontSize: "var(--text-lg)",
            fontWeight: 600,
            color: isProgramming ? "#667eea" : "#764ba2",
          }}
        >
          {effectivePhase}
        </div>
      ) : (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-bg-secondary)",
            textAlign: "center",
            fontSize: "var(--text-base)",
            color: "var(--color-text-secondary)",
          }}
        >
          {gameStatus === "LOBBY" ? "LOBBY" : isInProgress ? "PROGRAMMING" : "Waiting..."}
        </div>
      )}

      {/* Programming Timer */}
      {isProgramming && isInProgress && programmingTimerRemaining !== null && programmingTimerRemaining > 0 && (
          <div
              style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-md)",
                  background: "rgba(255, 193, 7, 0.12)",
                  border: "2px solid rgba(255, 193, 7, 0.35)",
                  textAlign: "center",
                  fontWeight: 700,
                  fontSize: "var(--text-lg)",
                  color: "#facc15",
              }}
          >
              ⏳ Programming ends in {programmingTimerRemaining}s
          </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        {/* Confirm Cards Button */}
        {isInProgress && isProgramming && (
          <button
            className="btn btn-success"
            onClick={onExecute}
            disabled={
              !canConfirmCards ||
              (programmingTimerRemaining !== null && programmingTimerRemaining <= 0)
            }
            style={{
              width: "100%",
              fontWeight: 600,
            }}
          >
            ✓ Confirm Cards
          </button>
        )}

        {/* Start Next Round Button */}
        {isHost && isInProgress && effectivePhase !== "PROGRAMMING" && players.length >= 2 && (
          <button
            className="btn btn-primary"
            onClick={() => onStartNextRound(gameId)}
            style={{
              width: "100%",
              fontWeight: 600,
            }}
          >
            ▶ Start Next Round
          </button>
        )}

        {/* Replay Moves Button */}
        {effectivePhase === "ACTIVATION" && !timerActive && (
          <button
            className="btn btn-primary"
            onClick={onReplayMoves}
            style={{
              width: "100%",
              fontWeight: 600,
            }}
          >
            ⟳ Replay Moves
          </button>
        )}

        {/* End Game Button */}
        {isHost && (
          <button
            className="btn btn-error"
            onClick={() => {
              const confirmed = confirm("Are you sure you want to end this game? This action cannot be undone.")
              if (confirmed) {
                onEndGame()
              }
            }}
            style={{
              width: "100%",
              fontWeight: 600,
            }}
          >
            ✕ End Game
          </button>
        )}
      </div>
    </div>
  )
}
"use client"

import { Board, BoardPlayer, Colour } from "@/types/api"
import {
  GameBoard,
  PlayerHand,
  RegisterArea,
  ExecuteButton,
  EndGameButton,
  GameEndedModal,
  PhaseNotification,
  PhaseIndicator,
  PlayerOtherHand,
} from "./"
import type { HandCard } from "@/services/cardService"
import type { UserSession } from "@/types/api"

interface GameViewProps {
  board: Board
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
  playerHand: HandCard[]
  registerSlots: (HandCard | null)[]
  displayCards: boolean
  user: UserSession | null
  gameId: string
  phase: string
  onCardDrop: (cardId: string, slotIndex: number) => void
  onCardRemove: (slotIndex: number) => void
  onCardReorder: (fromSlot: number, toSlot: number) => void
  onExecute: () => void
  onEndGame: () => void
  onStartGame: (gameId: string) => void
  onStartNextRound: (gameId: string) => void
  onReplayMoves: () => void
  gameEnded: boolean
  winnerName: string | null
  currentPhase: string | null
  phaseNotification: string | null
  otherHands: Record<string, HandCard[]>
}

export default function GameView({
  board,
  players,
  activePlayer,
  playerHand,
  registerSlots,
  displayCards,
  user,
  gameId,
  phase,
  onCardDrop,
  onCardRemove,
  onCardReorder,
  onExecute,
  onEndGame,
  onStartGame,
  onStartNextRound,
  onReplayMoves,
  gameEnded,
  winnerName,
  currentPhase,
  phaseNotification,
  otherHands
}: GameViewProps) {
  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  return (
    <div
      className="container"
      style={{
        minHeight: "100vh",
        padding: "var(--space-6) var(--space-2)",
        maxWidth: "1400px",
      }}
    >
      {/* Phase Notification */}
      <PhaseNotification message={phaseNotification} />

      {/* Phase Indicator */}
      <PhaseIndicator phase={currentPhase} gameStatus={board.status} />

      {/* Players list */}
      <div style={{ margin: "1rem 0" }}>
        <div
          style={{
            display: "grid",
            gap: "0.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          }}
        >
          {players?.map((p, i) => {
            const name = p.name
            const color = p.color
            const isActive = activePlayer?.id === p.id
            const checkpointsPassed = p.checkpointsPassed ?? 0

            return (
              <div
                key={`player-${p.id || i}`}
                title={name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 8,
                  cursor: "default",
                  textAlign: "left",
                  minHeight: 56,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background:
                      playerColors[(color ?? "BLUE") as keyof typeof playerColors] ??
                      "var(--color-accent-blue)",
                  }}
                />
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div
                    style={{
                      fontSize: "var(--text-base)",
                      fontWeight: isActive ? 700 : 600,
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                    }}
                  >
                    {name}
                    {isActive ? ` (You)` : null}
                  </div>
                  <div
                    style={{
                      fontSize: "var(--text-sm)",
                      color: "var(--color-accent-yellow)",
                      marginTop: 4,
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                    }}
                  >
                    Checkpoints Passed {checkpointsPassed}/2
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Game Board */}
      <GameBoard board={board} players={players} activePlayer={activePlayer} />

      {user && board && user.user.id === board.ownerId && board.status === "LOBBY" && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button className="btn btn-primary" onClick={() => onStartGame(gameId)}>
            Start Game
          </button>
        </div>
      )}

      {user && board && user.user.id === board.ownerId && board.status === "IN_PROGRESS" && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button className="btn btn-primary" onClick={() => onStartNextRound(gameId)}>
            Start Next round
          </button>
        </div>
      )}

      {/* End Game Button - visible to host only */}
      {user && board && user.user.id === board.ownerId && (
        <EndGameButton isHost={true} onEndGame={onEndGame} />
      )}

      {board && board.status === "LOBBY" && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            background: "rgba(0,0,0,0.04)",
            textAlign: "center",
            fontSize: "var(--text-3xl)",
          }}
        >
          Waiting for the game to start...
        </div>
      )}
      {board && board.status === "IN_PROGRESS" && !displayCards && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            background: "rgba(0,0,0,0.04)",
            textAlign: "center",
            fontSize: "var(--text-3xl)",
          }}
        >
          Waiting for the next round to start...
        </div>
      )}
      {phase && phase === "ACTIVATION" && !displayCards && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button className="btn btn-primary" onClick={() => onReplayMoves()}>
            Replay Moves
          </button>
        </div>
      )}

      <PlayerOtherHand
        players={players}
        activePlayer={activePlayer}
        hands={otherHands}
      />

      {/* Register Area */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <RegisterArea
          activePlayer={activePlayer}
          registerSlots={registerSlots}
          onCardDrop={onCardDrop}
          onCardRemove={onCardRemove}
          onCardReorder={onCardReorder}
        />
      )}

      {/* Player Hand */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <PlayerHand activePlayer={activePlayer} playerHand={playerHand} registerSlots={registerSlots} />
      )}

      {/* Execute Button */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <ExecuteButton registerSlots={registerSlots} onExecute={onExecute} />
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} winnerName={winnerName} />
    </div>
  )
}


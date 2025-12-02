"use client"

import { Board, BoardPlayer, Colour } from "@/types/api"
import {
  GameBoard,
  PlayerHand,
  RegisterArea,
  ExecuteButton,
  GameEndedModal,
  PhaseNotification,
  PhasePanel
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
  onCardDrop: (cardId: string, slotIndex: number) => void
  onCardRemove: (slotIndex: number) => void
  onCardReorder: (fromSlot: number, toSlot: number) => void
  onExecute: () => void
  onEndGame: () => void
  onStartGame: (gameId: string) => void
  onStartNextRound: (gameId: string) => void
  gameEnded: boolean
  winnerName: string | null
  currentPhase: string | null
  phaseNotification: string | null
  timerRemaining: number | null
  timerActive: boolean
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
  onCardDrop,
  onCardRemove,
  onCardReorder,
  onExecute,
  onEndGame,
  onStartGame,
  onStartNextRound,
  gameEnded,
  winnerName,
  currentPhase,
  phaseNotification,
  timerRemaining,
  timerActive,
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
        padding: "var(--space-4) var(--space-2)",
        maxWidth: "1400px",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-4)",
      }}
    >
      {/* Phase Notification */}
      <PhaseNotification message={phaseNotification} />

      {/* Top Section: Compact Player Info Bar */}
      <div style={{ 
        display: "flex", 
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "var(--space-2)",
        marginBottom: "var(--space-2)",
      }}>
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
                gap: "var(--space-2)",
                padding: "var(--space-2) var(--space-3)",
                borderRadius: "var(--radius-md)",
                backgroundColor: isActive ? "var(--color-bg-card)" : "var(--color-bg-secondary)",
                cursor: "default",
                minWidth: "fit-content",
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background:
                    playerColors[(color ?? "BLUE") as keyof typeof playerColors] ??
                    "var(--color-accent-blue)",
                  flexShrink: 0,
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div
                  style={{
                    fontSize: "var(--text-sm)",
                    fontWeight: isActive ? 700 : 600,
                    whiteSpace: "nowrap",
                    color: "var(--color-text-primary)",
                  }}
                >
                  {name}
                  {isActive ? ` (You)` : null}
                </div>
                <div
                  style={{
                    fontSize: "var(--text-xs)",
                    color: "var(--color-accent-yellow)",
                    whiteSpace: "nowrap",
                  }}
                >
                  🏁 {checkpointsPassed}/2
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Main Section: Two-Column Layout */}
      <div 
        className="game-main-layout"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "var(--space-4)",
          alignItems: "start",
        }}
      >
        {/* Left Column: Game Board */}
        <GameBoard board={board} players={players} activePlayer={activePlayer} />

        {/* Right Column: Phase Panel */}
        <div style={{ 
          display: "flex",
          justifyContent: "flex-end",
        }}>
          <PhasePanel
            phase={currentPhase}
            gameStatus={board.status}
            board={board}
            user={user}
            gameId={gameId}
            registerSlots={registerSlots}
            players={players}
            onExecute={onExecute}
            onStartNextRound={onStartNextRound}
            onEndGame={onEndGame}
            timerRemaining={timerRemaining}
            timerActive={timerActive}
          />
        </div>
      </div>

      {/* Start Game Button for Lobby */}
      {user && board && user.user.id === board.ownerId && board.status === "LOBBY" && players.length >= 2 && (
        <div style={{ display: "flex", justifyContent: "center", margin: "var(--space-4) 0" }}>
          <button className="btn btn-primary btn-lg" onClick={() => onStartGame(gameId)}>
            Start Game
          </button>
        </div>
      )}

      {/* Waiting Messages */}
      {board && board.status === "LOBBY" && (
        <div
          style={{
            margin: "var(--space-4) 0",
            padding: "var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-bg-secondary)",
            textAlign: "center",
            fontSize: "var(--text-lg)",
            color: "var(--color-text-secondary)",
          }}
        >
          Waiting for the game to start...
        </div>
      )}
      {board && board.status === "IN_PROGRESS" && !displayCards && (
        <div
          style={{
            margin: "var(--space-4) 0",
            padding: "var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-bg-secondary)",
            textAlign: "center",
            fontSize: "var(--text-lg)",
            color: "var(--color-text-secondary)",
          }}
        >
          Waiting for the next round to start...
        </div>
      )}

      {/* Bottom Section: Register, Hand, and Execute */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <>
          {/* Register Area */}
          <RegisterArea
            activePlayer={activePlayer}
            registerSlots={registerSlots}
            onCardDrop={onCardDrop}
            onCardRemove={onCardRemove}
            onCardReorder={onCardReorder}
          />

          {/* Player Hand */}
          <PlayerHand activePlayer={activePlayer} playerHand={playerHand} registerSlots={registerSlots} />

        </>
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} winnerName={winnerName} />
    </div>
  )
}


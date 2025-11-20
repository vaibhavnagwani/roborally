"use client"

import { Board, BoardPlayer, Colour } from "@/types/api"
import { 
  GameBoard, 
  PlayerHand, 
  RegisterArea, 
  GameEndedModal,
  PhaseNotification,
  GameControlsPanel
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
  currentPhase: string | null
  phaseNotification: string | null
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
  currentPhase,
  phaseNotification,
}: GameViewProps) {
  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  const isHost = user && board && user.user.id === board.ownerId

  // Separate active player from others
  const activePlayerData = activePlayer
    ? players.find((p) => p.id === activePlayer.id)
    : null
  const otherPlayers = players.filter((p) => p.id !== activePlayer?.id)

  return (
    <div
      className="container"
      style={{
        minHeight: "100vh",
        padding: "var(--space-6) var(--space-4)",
        maxWidth: "1600px",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-4)",
      }}
    >
      {/* Phase Notification */}
      <PhaseNotification message={phaseNotification} />

      {/* Top Row: Player List */}
      {players.length > 0 && (
        <ul
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "var(--space-6)",
            listStyle: "none",
            padding: 0,
            margin: "0 0 var(--space-4) 0",
            flexWrap: "wrap",
          }}
        >
          {players.map((p, i) => {
            const isActive = activePlayer?.id === p.id
            return (
              <li
                key={`player-${p.id || i}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "var(--space-2)",
                }}
              >
                {/* Player Avatar */}
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    background:
                      playerColors[(p.color ?? "BLUE") as keyof typeof playerColors] ??
                      "var(--color-accent-blue)",
                    flexShrink: 0,
                    border: isActive ? "3px solid var(--color-accent-teal)" : "none",
                  }}
                />
                
                {/* Player Name */}
                <div
                  style={{
                    fontSize: "var(--text-sm)",
                    fontWeight: isActive ? "var(--font-weight-bold)" : "var(--font-weight-medium)",
                    color: "var(--color-text-primary)",
                    textAlign: "center",
                  }}
                >
                  {p.name}
                  {isActive && " (You)"}
                </div>

                {/* Energy and Checkpoints */}
                <div
                  style={{
                    display: "flex",
                    gap: "var(--space-3)",
                    alignItems: "center",
                    fontSize: "var(--text-xs)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {/* Energy */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-1)",
                    }}
                  >
                    <span>⚡</span>
                    <span>0</span>
                  </div>

                  {/* Checkpoints */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-1)",
                    }}
                  >
                    <span>🚩</span>
                    <span>0</span>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Main Content Area: Board on Left, Controls on Right */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "var(--space-6)",
          alignItems: "start",
        }}
      >
        {/* Left: Game Board */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
          <GameBoard board={board} players={players} />

          {/* Lobby/Start Game Controls */}
          {isHost && board.status === "LOBBY" && players.length >= 2 && (
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
              <button className="btn btn-primary" onClick={() => onStartGame(gameId)}>
                Start Game
              </button>
            </div>
          )}

          {/* Waiting Messages */}
          {board.status === "LOBBY" && (
            <div
              className="card"
              style={{
                padding: "var(--space-4)",
                textAlign: "center",
                fontSize: "var(--text-lg)",
                color: "var(--color-text-secondary)",
              }}
            >
              Waiting for the game to start...
            </div>
          )}
          {board.status === "IN_PROGRESS" && !displayCards && (
            <div
              className="card"
              style={{
                padding: "var(--space-4)",
                textAlign: "center",
                fontSize: "var(--text-lg)",
                color: "var(--color-text-secondary)",
              }}
            >
              Waiting for the next round to start...
            </div>
          )}
        </div>

        {/* Right: Controls Panel */}
        <div>
          <GameControlsPanel
            currentPhase={currentPhase}
            gameStatus={board.status}
            registerSlots={registerSlots}
            onExecute={onExecute}
            onStartNextRound={() => onStartNextRound(gameId)}
            onEndGame={onEndGame}
            isHost={!!isHost}
            displayCards={displayCards}
          />
        </div>
      </div>

      {/* Bottom: Programming Area (Register and Hand) */}
      {activePlayer && board.status === "IN_PROGRESS" && displayCards && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-4)",
            marginTop: "var(--space-2)",
          }}
        >
          {/* Register Area */}
          <RegisterArea
            activePlayer={activePlayer}
            registerSlots={registerSlots}
            onCardDrop={onCardDrop}
            onCardRemove={onCardRemove}
            onCardReorder={onCardReorder}
          />

          {/* Player Hand */}
          <PlayerHand
            activePlayer={activePlayer}
            playerHand={playerHand}
            registerSlots={registerSlots}
          />
        </div>
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} />
    </div>
  )
}


"use client"

import { Board, BoardPlayer, Colour } from "@/types/api"
import {
  GameBoard,
  PlayerHand,
  RegisterArea,
  GameEndedModal,
  PhaseNotification,
  PhaseIndicator
} from "./"
import type { HandCard } from "@/services/cardService"
import type { UserSession } from "@/types/api"
import type { InteractiveEvent } from "@/websocket/types"
import PhasePanel from "./PhasePanel"
import styles from "./GameView.module.css"
import InteractiveChoiceArea from "./InteractiveChoiceArea"

type InteractivePayload = InteractiveEvent['payload']

/*
  Authors:
  Oscar Cronvall, s252241
  Nathan Ferreira, s243231
*/

interface GameViewProps {
  board: Board
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
  playerHand: HandCard[]
  registerSlots: (HandCard | null)[]
  submittedRegisters: (HandCard | null)[]
  displayCards: boolean
  playerCards: Record<string, (HandCard | null | 'FELL')[]>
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
  interactiveRequest: InteractivePayload | null
  interactiveWaitingFor: string | null
  onInteractiveChoiceSubmit: (chosenCommand: string) => void
  programmingTimerRemaining: number | null
}

export default function GameView({
  board,
  players,
  activePlayer,
  playerHand,
  registerSlots,
  submittedRegisters,
  displayCards,
  playerCards,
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
  interactiveRequest,
  interactiveWaitingFor,
  onInteractiveChoiceSubmit,
  programmingTimerRemaining,
}: GameViewProps) {
  // Prefer an explicit currentPhase (from round events/backend), but fall back to local phase state.
  const effectivePhase = currentPhase || phase || "PROGRAMMING"
  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  const orderedPlayers = players.sort((a, b) => {
    // Active player first
    if (activePlayer) {
      if (a.id === activePlayer.id) return -1
      if (b.id === activePlayer.id) return 1
    }
    // Then by player name
    return a.name.localeCompare(b.name)
  })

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
      <PhaseIndicator phase={effectivePhase} gameStatus={board.status} />

      {/* Waiting banner for other players during interactive choice */}
      {interactiveWaitingFor && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            background: "rgba(0,0,0,0.04)",
            textAlign: "center",
            fontSize: "var(--text-lg)",
            fontWeight: 600,
          }}
        >
          Waiting for {interactiveWaitingFor} to pick an interactive card...
        </div>
      )}

      {/* Players list */}
      <div style={{ margin: "1rem 0" }}>
        <div
          style={{
            display: "grid",
            gap: "0.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          }}
        >
          {orderedPlayers.map((p, i) => {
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
                  flexDirection: "column",
                  gap: "0.5rem",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 8,
                  cursor: "default",
                  textAlign: "left",
                }}
              >
                {/* Player info */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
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
                      🚩 {checkpointsPassed}/2
                    </div>
                  </div>
                </div>

                {/* Player cards preview */}
                {phase === 'ACTIVATION' && playerCards[p.id] && playerCards[p.id].some(c => c !== null) && (
                  <div style={{
                    display: "flex",
                    gap: "var(--space-1)",
                    flexWrap: "wrap",
                    marginTop: "var(--space-1)",
                  }}>
                    {playerCards[p.id].map((card, idx) => (
                      <div
                        key={`${p.id}-slot-${idx}`}
                        className="card"
                        style={{
                          minHeight: "calc(var(--card-height) * 0.6)",
                          minWidth: "calc(var(--card-width) * 0.5)",
                          height: "calc(var(--card-height) * 0.6)",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "var(--space-1)",
                          boxSizing: 'unset',
                          opacity: card ? 1 : 0.6,
                          border: card ? "2px solid var(--color-primary)" : "2px dashed var(--color-border)",
                        }}
                      >
                        {card && card !== 'FELL' ? (
                          <>
                            <div style={{ fontSize: "20px" }}>{card.icon}</div>
                            <div style={{ fontSize: "9px", textAlign: "center", marginTop: "2px" }}>
                              {card.name}
                            </div>
                          </>
                        ) : card === 'FELL' ? (
                          <>
                            <div style={{ fontSize: "20px", color: "var(--color-error)", fontWeight: "bold" }}>✕</div>
                            <div style={{ fontSize: "9px", textAlign: "center", marginTop: "2px" }}>
                              Robot Fell Off
                            </div>
                          </>
                        ) : (
                          <div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
                            {idx + 1}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Main board + phase controls layout */}
      <div className={styles.gameLayout}>
        <div className={styles.boardColumn}>
          <GameBoard board={board} players={players} activePlayer={activePlayer} />

          {user && board && user.user.id === board.ownerId && board.status === "LOBBY" && players.length >= 2 && (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
              <button className="btn btn-primary" onClick={() => onStartGame(gameId)}>
                Start Game
              </button>
            </div>
          )}
        </div>

        <div className={styles.phasePanel}>
          <PhasePanel
            phase={effectivePhase}
            gameStatus={board.status}
            board={board}
            user={user}
            gameId={gameId}
            registerSlots={registerSlots}
            players={players}
            onExecute={onExecute}
            onStartNextRound={onStartNextRound}
            onEndGame={onEndGame}
            onReplayMoves={onReplayMoves}
            programmingTimerRemaining={programmingTimerRemaining}
            timerActive={false}
          />
        </div>
      </div>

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

      {/* Interactive choice area for the deciding player */}
      {interactiveRequest && (
        <InteractiveChoiceArea
          request={interactiveRequest}
          submittedRegisters={submittedRegisters}
          onSubmit={onInteractiveChoiceSubmit}
        />
      )}

      {/* Register Area */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && !interactiveRequest && (
        <RegisterArea
          activePlayer={activePlayer}
          registerSlots={registerSlots}
          onCardDrop={onCardDrop}
          onCardRemove={onCardRemove}
          onCardReorder={onCardReorder}
        />
      )}

      {/* Player Hand */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && !interactiveRequest && (
        <PlayerHand activePlayer={activePlayer} playerHand={playerHand} registerSlots={registerSlots} />
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} winnerName={winnerName} />
    </div>
  )
}


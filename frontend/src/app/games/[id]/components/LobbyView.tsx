"use client"

import { useState, useCallback } from "react"
import { Board, BoardPlayer, Colour, UserSession } from "@/types/api"
import { gameService } from "@/services/gameService"
import { boardService } from "@/services/boardService"
import { EndGameButton } from "./"
import { useLobbyEvents } from "@/app/hooks/useWebSocket"

interface LobbyViewProps {
  board: Board
  players: BoardPlayer[]
  user: UserSession | null
  gameId: string
  onBoardUpdate: (board: Board, players: BoardPlayer[]) => void
  onStartGame: (gameId: string) => void
  onEndGame: () => void
}

export default function LobbyView({ board, players, user, gameId, onBoardUpdate, onStartGame, onEndGame }: LobbyViewProps) {
  const isHost = user && board && user.user.id === board.ownerId
  const [notification, setNotification] = useState<string | null>(null)

  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  // Show a temporary notification message
  const showNotification = useCallback((message: string, duration: number = 3000) => {
    setNotification(message)
    setTimeout(() => setNotification(null), duration)
  }, [])

  // Refresh board data and update player list
  const refreshBoardData = useCallback(async () => {
    try {
      const data = await boardService.getBoard({ gameId })
      
      const gamePlayers: BoardPlayer[] = data.players ?? []
      const playersFromBoard: BoardPlayer[] = []
      const spaces = data.spaces || []
      
      for (const s of spaces) {
        const els = Array.isArray(s.elements) ? s.elements : []
        const player = els.find(e => e.type === 'player')
        if (player) {
          const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
          if (gp) {
            const direction = player.heading ?? 'SOUTH'
            playersFromBoard.push({ ...gp, id: player.id, heading: direction })
          }
        }
      }

      onBoardUpdate(data, playersFromBoard)
    } catch (error) {
      console.error('Failed to refresh board data:', error)
    }
  }, [gameId, onBoardUpdate])

  // Handle lobby events
  const handleLobbyEvent = useCallback(async (event: { type: string; payload?: { username?: string; status?: string } }) => {
    console.log('📡 Lobby Event:', event)

    if (event.type === 'USER_JOINED_LOBBY') {
      const username = event.payload?.username || 'A player'
      showNotification(`${username} joined the lobby`)

      // Add a small delay to ensure database transaction is committed
      await new Promise(resolve => setTimeout(resolve, 300))
      
      await refreshBoardData()
    } else if (event.type === 'GAME_STATUS_CHANGED') {
      // Game status changed - the parent component will handle the transition
      console.log('Game status changed in lobby:', event.payload)
    }
  }, [showNotification, refreshBoardData])

  // Subscribe to lobby events
  useLobbyEvents(gameId, handleLobbyEvent)

  const handleKickPlayer = async (userId: string) => {
    if (!isHost) return

    if (!confirm("Are you sure you want to kick this player?")) {
      return
    }

    try {
      await gameService.kick({ gameId, playerId: userId })
      await refreshBoardData()
    } catch (error) {
      console.error("Failed to kick player:", error)
      alert("Failed to kick player. Please try again.")
    }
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
      <h1 style={{ marginBottom: "var(--space-4)", fontSize: "var(--text-3xl)", textAlign: "center" }}>
        Game Lobby
      </h1>

      {/* Notification banner */}
      {notification && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            right: "20px",
            padding: "var(--space-3) var(--space-4)",
            background: "var(--color-accent-blue)",
            color: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            zIndex: 1000,
            animation: "slideIn 0.3s ease-out",
            maxWidth: "300px",
          }}
        >
          {notification}
        </div>
      )}

      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>

      {/* Players list */}
      <div style={{ margin: "2rem 0" }}>
        <h2 style={{ marginBottom: "var(--space-4)", fontSize: "var(--text-2xl)", textAlign: "center" }}>Players</h2>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-4)",
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          {players?.map((p, i) => {
            const name = p.name
            const color = p.color
            const isCurrentUser = user && p.user?.id === user.user.id
            const canKick = isHost && !isCurrentUser && p.user?.id

            return (
              <div
                key={`player-${p.id || i}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "var(--space-2)",
                  padding: "var(--space-3)",
                  minWidth: "120px",
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: "50%",
                    background:
                      playerColors[(color ?? "BLUE") as keyof typeof playerColors] ??
                      "var(--color-accent-blue)",
                    border: isCurrentUser ? "3px solid var(--color-border-accent)" : "none",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  }}
                />
                <div
                  style={{
                    fontSize: "var(--text-sm)",
                    fontWeight: isCurrentUser ? 700 : 600,
                    textAlign: "center",
                    wordBreak: "break-word",
                    maxWidth: "120px",
                  }}
                >
                  {name}
                  {isCurrentUser ? " (You)" : ""}
                </div>
                {canKick && (
                  <button
                    className="btn btn-error btn-sm"
                    onClick={() => handleKickPlayer(p.user!.id)}
                    style={{
                      marginTop: "var(--space-1)",
                      fontSize: "var(--text-xs)",
                      padding: "0.25rem 0.5rem",
                    }}
                  >
                    Kick
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Start Game Button - visible to host only */}
      {isHost && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", margin: "2rem 0" }}>
          <button className="btn btn-primary" onClick={() => onStartGame(gameId)}>
            Start Game
          </button>
        </div>
      )}

      {/* End Game Button - visible to host only */}
      {isHost && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: "1rem 0" }}>
          <EndGameButton isHost={true} gameId={gameId} onEndGame={onEndGame} />
        </div>
      )}

      {/* Waiting message */}
      <div
        style={{
          margin: "2rem 0",
          padding: "1rem",
          borderRadius: "6px",
          background: "rgba(0,0,0,0.04)",
          textAlign: "center",
          fontSize: "var(--text-xl)",
        }}
      >
        Waiting for the game to start...
      </div>
    </div>
  )
}


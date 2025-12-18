"use client"

/**
 * Authors:
 * Oscar Cronvall, s252241
 */

interface EndGameButtonProps {
  isHost: boolean
  onEndGame: () => void
}

export default function EndGameButton({ isHost, onEndGame }: EndGameButtonProps) {
  if (!isHost) return null

  const handleEndGame = () => {
    const confirmed = confirm("Are you sure you want to end this game? This action cannot be undone.")
    if (confirmed) {
      onEndGame()
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
      <button
        className="btn btn-error"
        onClick={handleEndGame}
        style={{ fontWeight: 600 }}
      >
        End Game
      </button>
    </div>
  )
}

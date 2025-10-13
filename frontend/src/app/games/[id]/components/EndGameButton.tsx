"use client"

interface EndGameButtonProps {
  isHost: boolean
  gameId: string
  onEndGame: () => void
}

export default function EndGameButton({ isHost, gameId, onEndGame }: EndGameButtonProps) {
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

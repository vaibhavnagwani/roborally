"use client"

interface PhaseIndicatorProps {
  phase: string | null
  gameStatus: string | undefined
}

export default function PhaseIndicator({ phase, gameStatus }: PhaseIndicatorProps) {
  if (!phase || gameStatus !== "IN_PROGRESS") {
    return null
  }

  const isProgramming = phase === "PROGRAMMING"
  
  return (
    <div
      style={{
        margin: "0 0 1rem 0",
        padding: "0.75rem 1rem",
        borderRadius: "6px",
        background: isProgramming 
          ? "rgba(102, 126, 234, 0.1)" 
          : "rgba(118, 75, 162, 0.1)",
        border: isProgramming
          ? "2px solid rgba(102, 126, 234, 0.3)"
          : "2px solid rgba(118, 75, 162, 0.3)",
        textAlign: "center",
        fontSize: "1rem",
        fontWeight: 600,
        color: isProgramming ? "#667eea" : "#764ba2",
      }}
    >
      Current Phase: {phase}
    </div>
  )
}

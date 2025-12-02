"use client"

interface TimerProps {
  remainingSeconds: number | null
  isActive: boolean
}

export default function Timer({ remainingSeconds, isActive }: TimerProps) {
  if (!isActive || remainingSeconds === null) {
    return null
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  const isWarning = remainingSeconds <= 10
  const isCritical = remainingSeconds <= 5

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-2)",
        padding: "var(--space-3) var(--space-4)",
        borderRadius: "var(--radius-md)",
        backgroundColor: isCritical
          ? "var(--color-error)"
          : isWarning
          ? "var(--color-warning)"
          : "var(--color-bg-card)",
        border: `2px solid ${
          isCritical
            ? "var(--color-error)"
            : isWarning
            ? "var(--color-warning)"
            : "var(--color-border)"
        }`,
        boxShadow: isWarning
          ? "0 4px 12px rgba(255, 193, 7, 0.3)"
          : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          fontSize: "var(--text-2xl)",
          fontWeight: "var(--font-weight-bold)",
          color: isCritical || isWarning ? "var(--color-text-inverse)" : "var(--color-text-primary)",
          fontFamily: "monospace",
          letterSpacing: "0.1em",
        }}
      >
        {formattedTime}
      </div>
      {isWarning && (
        <div
          style={{
            fontSize: "var(--text-lg)",
            color: "var(--color-text-inverse)",
          }}
        >
          ⏰
        </div>
      )}
    </div>
  )
}


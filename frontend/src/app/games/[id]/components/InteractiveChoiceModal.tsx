"use client"

import { useEffect, useState } from "react"
import type { HandCard } from "@/types/cards"
import type { InteractiveEvent } from "@/websocket/types"
import { serverToClientMap } from "@/types/cards"
import { baseCards } from "@/services/cardData"

type InteractivePayload = InteractiveEvent["payload"]

interface InteractiveChoiceModalProps {
  request: InteractivePayload | null
  submittedRegisters: (HandCard | null)[]
  onSubmit: (chosenCommand: string) => void
}

export default function InteractiveChoiceModal({
  request,
  submittedRegisters,
  onSubmit,
}: InteractiveChoiceModalProps) {
  const [selectedCmd, setSelectedCmd] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState<number>(30)

  // Reset local state when a new request arrives
  useEffect(() => {
    if (request) {
      setSelectedCmd(null)
      setSecondsLeft(30)
    }
  }, [request])

  // Local countdown (backend enforces its own timeout separately)
  useEffect(() => {
    if (!request) return
    if (secondsLeft <= 0) return

    const id = window.setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => window.clearInterval(id)
  }, [request, secondsLeft])

  useEffect(() => {
    if (secondsLeft === 0 && request && interactiveOptions.length > 0) {
      // Auto-select a random option when time runs out
      const randomIndex = Math.floor(Math.random() * interactiveOptions.length)
      const randomCmd = interactiveOptions[randomIndex].cmd
      onSubmit(randomCmd)
    }
  }, [secondsLeft, request])

  if (!request) return null

  // Map backend Command enums to client card metadata
  const interactiveOptions = request.options.map((cmd: string) => {
    const clientType = serverToClientMap[cmd] ?? cmd
    const base = baseCards.find(card => card.type === clientType)
    return {
      cmd,
      label: base?.name ?? cmd,
      description: base?.description ?? "",
      icon: base?.icon ?? "❓",
    }
  })

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 40,
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 760,
          width: "min(760px, 96vw)",
          padding: "var(--space-4)",
          boxShadow: "0 18px 45px rgba(0,0,0,0.45)",
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: "var(--space-2)" }}>
          Interactive card choice
        </h3>

        {/* Submitted registers context */}
        <div style={{ marginBottom: "var(--space-3)" }}>
          <div
            style={{
              fontWeight: 600,
              marginBottom: "var(--space-2)",
              fontSize: "var(--text-sm)",
            }}
          >
            Your programmed registers (1–5)
          </div>
          <div
            style={{
              display: "flex",
              gap: "var(--space-3)",
              flexWrap: "nowrap",
              justifyContent: "flex-start",
              overflowX: "auto",
            }}
          >
            {submittedRegisters.map((card, slotIndex) => (
              <div
                key={slotIndex}
                className="card card-elevated"
                style={{
                  flex: "0 0 auto",
                  width: 120,
                  height: 170,
                  minHeight: 170,
                  position: "relative",
                  backgroundColor: card
                    ? "var(--color-bg-card)"
                    : "var(--color-bg-secondary)",
                  border: card
                    ? "2px solid var(--color-accent-blue)"
                    : "1px dashed var(--color-border)",
                  borderRadius: 8,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  boxSizing: "border-box",
                  padding: "var(--space-1)",
                }}
              >
                {/* Slot number badge */}
                <div
                  style={{
                    position: "absolute",
                    top: "var(--space-1)",
                    left: "var(--space-1)",
                    width: 20,
                    height: 20,
                    backgroundColor: "var(--color-accent-blue)",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    color: "var(--color-text-inverse)",
                    fontWeight: "var(--font-weight-bold)",
                    border: "2px solid var(--color-bg-primary)",
                  }}
                >
                  {slotIndex + 1}
                </div>
                {card ? (
                  <>
                    <div
                      style={{
                        fontSize: 20,
                        marginBottom: 4,
                      }}
                    >
                      {card.icon}
                    </div>
                    <h4
                      className="text-xs text-primary text-center"
                      style={{
                        margin: 0,
                        fontWeight: "var(--font-weight-semibold)",
                        fontSize: 12,
                        lineHeight: "1.2",
                      }}
                    >
                      {card.name}
                    </h4>
                  </>
                ) : (
                  <div
                    style={{
                      color: "var(--color-text-secondary)",
                      fontSize: 10,
                      textAlign: "center",
                      fontStyle: "italic",
                    }}
                  >
                    (empty)
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <p style={{ marginBottom: "var(--space-2)" }}>
          Choose how your interactive card should behave.
        </p>

        {/* Countdown indicator */}
        <div
          style={{
            marginBottom: "var(--space-3)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "var(--text-sm)",
          }}
        >
          <span>Time remaining:</span>
          <span
            style={{
              fontWeight: 700,
              color:
                secondsLeft <= 5
                  ? "var(--color-error)"
                  : "var(--color-accent-yellow)",
            }}
          >
            {secondsLeft}s
          </span>
        </div>

        {/* Options, styled like cards */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            marginBottom: "var(--space-3)",
            justifyContent: "center",
            maxHeight: 320,
            overflowY: "auto",
          }}
        >
          {interactiveOptions.map(opt => {
            const isSelected = selectedCmd === opt.cmd
            return (
              <div
                key={opt.cmd}
                className="card card-elevated"
                onClick={() =>
                  secondsLeft > 0 && setSelectedCmd(opt.cmd)
                }
                style={{
                  flex: "0 0 auto",
                  minWidth: 220,
                  width: 220,
                  height: 150,
                  position: "relative",
                  backgroundColor: "var(--color-bg-card)",
                  border: isSelected
                    ? "2px solid var(--color-accent-blue)"
                    : "1px solid var(--color-border)",
                  transform: isSelected ? "scale(1.03)" : "scale(1)",
                  transition: "all var(--transition-base)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "var(--space-1)",
                  boxSizing: "border-box",
                  opacity: secondsLeft > 0 ? 1 : 0.6,
                  cursor: secondsLeft > 0 ? "pointer" : "not-allowed",
                }}
              >
                <div
                  style={{
                    fontSize: 26,
                    marginBottom: 4,
                  }}
                >
                  {opt.icon}
                </div>
                <h4
                  className="text-xs text-primary text-center"
                  style={{
                    margin: 0,
                    fontWeight: "var(--font-weight-semibold)",
                    fontSize: 14,
                    lineHeight: "1.2",
                  }}
                >
                  {opt.label}
                </h4>
                <p
                  className="text-xs text-secondary text-center"
                  style={{
                    marginTop: 4,
                    fontSize: 12,
                  }}
                >
                  {opt.description}
                </p>
              </div>
            )
          })}
        </div>

        <button
          className="btn btn-success"
          disabled={!selectedCmd || secondsLeft <= 0}
          onClick={() => {
            if (selectedCmd && secondsLeft > 0) {
              onSubmit(selectedCmd)
            }
          }}
          style={{ width: "100%", fontWeight: 600 }}
        >
          Submit choice
        </button>
      </div>
    </div>
  )
}



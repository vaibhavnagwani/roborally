"use client"

import { useEffect, useState } from "react"
import type { HandCard } from "@/types/cards"
import type { InteractiveEvent } from "@/websocket/types"
import { serverToClientMap } from "@/types/cards"
import { baseCards } from "@/services/cardData"

/*
  Authors:
  Oscar Cronvall, s252241
  Nathan Ferreira, s243231
*/

type InteractivePayload = InteractiveEvent["payload"]

interface InteractiveChoiceAreaProps {
  request: InteractivePayload | null
  submittedRegisters: (HandCard | null)[]
  onSubmit: (chosenCommand: string) => void
}

export default function InteractiveChoiceArea({
  request,
  submittedRegisters,
  onSubmit,
}: InteractiveChoiceAreaProps) {
  const [selectedCmd, setSelectedCmd] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState<number>(30)

  // Reset local state when a new request arrives
  useEffect(() => {
    if (request) {
      setSelectedCmd(null)
      setSecondsLeft(30)
    }
  }, [request])

  // Map backend Command enums to client card metadata
  const interactiveOptions = request
    ? request.options.map((cmd: string) => {
      const clientType = serverToClientMap[cmd] ?? cmd
      const base = baseCards.find(card => card.type === clientType)
      return {
        cmd,
        label: base?.name ?? cmd,
        description: base?.description ?? "",
        icon: base?.icon ?? "❓",
      }
    })
    : []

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
  }, [secondsLeft, request, interactiveOptions, onSubmit])

  if (!request) return null

  return (
    <div
      className="card"
      style={{
        marginTop: "var(--space-4)",
        marginBottom: "var(--space-6)",
        padding: "var(--space-4)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-4)",
        }}
      >
        {/* Header + timer */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-2)",
          }}
        >
          <div>
            <h3 style={{ margin: 0, marginBottom: "var(--space-1)" }}>
              Interactive card choice
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: "var(--text-sm)",
                color: "var(--color-text-secondary)",
              }}
            >
              Choose how your interactive card should behave.
            </p>
          </div>

          {/* Countdown indicator */}
          <div
            style={{
              padding: "0.35rem 0.75rem",
              borderRadius: "999px",
              backgroundColor: "var(--color-bg-secondary)",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "var(--text-sm)",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            <span>Time left:</span>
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
        </div>

        {/* Layout: submitted registers (top) + options (bottom) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-4)",
          }}
        >
          {/* Submitted registers context */}
          <div>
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
                gap: "var(--space-2)",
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
                    width: 100,
                    height: 150,
                    minHeight: 150,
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
                          fontSize: 18,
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
                          fontSize: 11,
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

          {/* Options, styled like compact cards */}
          <div>
            <div
              style={{
                fontWeight: 600,
                marginBottom: "var(--space-2)",
                fontSize: "var(--text-sm)",
              }}
            >
              Available behaviours
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "var(--space-2)",
              }}
            >
              {interactiveOptions.map(opt => {
                const isSelected = selectedCmd === opt.cmd
                return (
                  <button
                    key={opt.cmd}
                    type="button"
                    onClick={() => secondsLeft > 0 && setSelectedCmd(opt.cmd)}
                    disabled={secondsLeft <= 0}
                    className="card card-elevated"
                    style={{
                      textAlign: "left",
                      padding: "var(--space-2)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "flex-start",
                      gap: "var(--space-1)",
                      cursor: secondsLeft > 0 ? "pointer" : "not-allowed",
                      backgroundColor: "var(--color-bg-card)",
                      border: isSelected
                        ? "2px solid var(--color-accent-blue)"
                        : "1px solid var(--color-border)",
                      transform: isSelected ? "scale(1.02)" : "scale(1)",
                      transition: "all var(--transition-base)",
                      opacity: secondsLeft > 0 ? 1 : 0.7,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-2)",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 22,
                          flexShrink: 0,
                        }}
                      >
                        {opt.icon}
                      </div>
                      <h4
                        className="text-xs text-primary"
                        style={{
                          margin: 0,
                          fontWeight: "var(--font-weight-semibold)",
                          fontSize: 13,
                          lineHeight: "1.2",
                        }}
                      >
                        {opt.label}
                      </h4>
                    </div>
                    {opt.description && (
                      <p
                        className="text-xs text-secondary"
                        style={{
                          margin: 0,
                          fontSize: 11,
                          lineHeight: 1.4,
                        }}
                      >
                        {opt.description}
                      </p>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Submit button */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            className="btn btn-success"
            disabled={!selectedCmd || secondsLeft <= 0}
            onClick={() => {
              if (selectedCmd && secondsLeft > 0) {
                onSubmit(selectedCmd)
              }
            }}
            style={{
              minWidth: 180,
              fontWeight: 600,
            }}
          >
            Submit choice
          </button>
        </div>
      </div>
    </div>
  )
}



"use client"

import { useState } from "react"
import { type HandCard } from "@/types/cards"
import { BoardPlayer, Colour } from "@/types/api"

interface PlayerHandProps {
  activePlayer: BoardPlayer | null
  playerHand: HandCard[]
  registerSlots: (HandCard | null)[]
}

export default function PlayerHand({ activePlayer, playerHand, registerSlots }: PlayerHandProps) {
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set())

  if (!activePlayer) return null

  // Unique colors for each player from styleguide
  const playerColors: Record<Colour, string> = {
    'BLUE': "var(--color-accent-blue)",
    'GREEN': "var(--color-accent-green)",
    'YELLOW': "var(--color-accent-yellow)",
    'RED': "var(--color-accent-red)",
    'PINK': "var(--color-accent-pink)",
    'PURPLE': "var(--color-accent-purple)",
  }

  const playerColor = playerColors[activePlayer.color as keyof typeof playerColors]

  // Toggle card flip state
  const toggleCardFlip = (cardId: string, event: React.MouseEvent) => {
    event.stopPropagation() // Prevent card selection when clicking info button
    setFlippedCards(prev => {
      const newSet = new Set(prev)
      if (newSet.has(cardId)) {
        newSet.delete(cardId)
      } else {
        newSet.add(cardId)
      }
      return newSet
    })
  }

  // Check if a card is already in register slots
  const isCardInRegister = (cardId: string) => {
    return registerSlots.some(slot => slot?.id === cardId)
  }

  const handleDragStart = (e: React.DragEvent, card: HandCard) => {
    e.dataTransfer.setData('text/plain', card.id)
    e.dataTransfer.effectAllowed = 'move'

    // Create a simple drag image element
    const dragImage = document.createElement('div')
    dragImage.innerHTML = `
      <div style="
        width: 140px;
        height: 150px;
        background: var(--color-bg-card);
        border: 1px solid var(--color-border);
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: var(--space-1);
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        font-family: inherit;
      ">
        <div style="font-size: 32px; margin-bottom: 4px;">${card.icon}</div>
        <div style="font-size: 16px; font-weight: 600; text-align: center; line-height: 1.2;">${card.name}</div>
      </div>
    `

    dragImage.style.position = 'absolute'
    dragImage.style.top = '-1000px'
    dragImage.style.left = '-1000px'
    dragImage.style.pointerEvents = 'none'

    document.body.appendChild(dragImage)

    // Set the drag image
    e.dataTransfer.setDragImage(dragImage, 70, 75)

    // Clean up after drag starts
    setTimeout(() => {
      if (document.body.contains(dragImage)) {
        document.body.removeChild(dragImage)
      }
    }, 0)
  }

  const handleDragEnd = () => {
    // Reset any visual feedback if needed
  }

  return (
    <div className="card" style={{ marginBottom: "var(--space-4)", padding: "var(--space-3)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-2)", color: playerColor, fontSize: "var(--text-sm)" }}>
        Your Hand
      </h3>
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--space-2)",
        justifyContent: "center",
        paddingBottom: "var(--space-1)"
      }}>
        {playerHand.map((card) => {
          const isFlipped = flippedCards.has(card.id)
          const isInRegister = isCardInRegister(card.id)
          return (
            <div
              key={card.id}
              className="card card-elevated"
              style={{
                flex: "0 0 auto",
                width: "clamp(95px, 7vw, 115px)",
                height: "clamp(115px, 8.5vw, 140px)",
                minHeight: "clamp(115px, 8.5vw, 140px)",
                position: "relative",
                backgroundColor: isInRegister
                  ? `${playerColor}20`
                  : "var(--color-bg-card)",
                border: isInRegister
                  ? `2px solid ${playerColor}`
                  : "1px solid var(--color-border)",
                transition: "all var(--transition-base)",
                transform: isInRegister ? "scale(1.02)" : "scale(1)",
                opacity: isInRegister ? 0.9 : 1,
                overflow: "hidden",
                perspective: "1000px",
                cursor: isInRegister ? "not-allowed" : "grab",
                padding: "clamp(4px, 0.5vw, 8px)",
              }}
              draggable={!isInRegister}
              onDragStart={(e) => handleDragStart(e, card)}
              onDragEnd={handleDragEnd}
            >
              {/* Card Front */}
              <div
                style={{
                  cursor: isInRegister ? "not-allowed" : "pointer",
                  height: "100%",
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                  transition: "transform 0.6s ease-in-out",
                  backfaceVisibility: "hidden",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  padding: "clamp(2px, 0.3vw, 4px)",
                  boxSizing: "border-box",
                }}
              >
                <div style={{
                  fontSize: "clamp(20px, 1.8vw, 26px)",
                  marginBottom: "clamp(2px, 0.3vw, 4px)",
                }}>
                  {card.icon}
                </div>
                <h4 className="text-xs text-primary text-center" style={{
                  margin: "0",
                  fontWeight: "var(--font-weight-semibold)",
                  fontSize: "clamp(11px, 0.9vw, 13px)",
                  lineHeight: "1.2"
                }}>
                  {card.name}
                </h4>

                {/* Register indicator for cards in register */}
                {isInRegister && (
                  <div style={{
                    position: "absolute",
                    top: "clamp(2px, 0.3vw, 4px)",
                    left: "clamp(2px, 0.3vw, 4px)",
                    width: "clamp(14px, 1.1vw, 18px)",
                    height: "clamp(14px, 1.1vw, 18px)",
                    backgroundColor: playerColor,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "clamp(10px, 0.75vw, 12px)",
                    color: "var(--color-text-inverse)",
                    fontWeight: "var(--font-weight-bold)",
                    border: "1px solid var(--color-bg-primary)"
                  }}>
                    ✓
                  </div>
                )}
              </div>

              {/* Card Back */}
              <div
                style={{
                  height: "100%",
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: isFlipped ? "rotateY(0deg)" : "rotateY(-180deg)",
                  transition: "transform 0.6s ease-in-out",
                  backfaceVisibility: "hidden",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  padding: "clamp(2px, 0.3vw, 4px)",
                  backgroundColor: "var(--color-bg-secondary)",
                  boxSizing: "border-box",
                }}
              >
                <p className="text-xs text-secondary text-center" style={{
                  margin: "0",
                  lineHeight: "1.2",
                  fontSize: "clamp(10px, 0.8vw, 12px)"
                }}>
                  {card.description}
                </p>
              </div>

              {/* Info button */}
              <button
                onClick={(e) => toggleCardFlip(card.id, e)}
                style={{
                  position: "absolute",
                  bottom: "clamp(2px, 0.3vw, 4px)",
                  right: "clamp(2px, 0.3vw, 4px)",
                  width: "clamp(14px, 1.1vw, 18px)",
                  height: "clamp(14px, 1.1vw, 18px)",
                  borderRadius: "50%",
                  backgroundColor: playerColor,
                  border: "none",
                  color: "var(--color-text-inverse)",
                  fontSize: "clamp(10px, 0.75vw, 12px)",
                  fontWeight: "var(--font-weight-bold)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 10,
                }}
                title={isFlipped ? "Hide details" : "Show details"}
              >
                i
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

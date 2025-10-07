"use client"

import { useState } from "react"
import { type HandCard } from "@/types/cards"

interface PlayerHandProps {
  playerId: string
  playerHand: HandCard[]
  onCardSelect: (cardId: string) => void
}

export default function PlayerHand({ playerId, playerHand, onCardSelect }: PlayerHandProps) {
  // Unique colors for each player from styleguide
  const playerColors = [
    "var(--color-accent-blue)",
    "var(--color-accent-green)",
    "var(--color-accent-yellow)", 
    "var(--color-accent-teal)",
  ]

  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white"
    if (bg.includes("yellow") || bg.includes("orange") || bg.includes("teal")) return "black"
    return "white"
  }

  const playerIdx = parseInt(playerId, 10) - 1
  const playerColor = playerColors[playerIdx % playerColors.length]
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set())

  // Get the register number for a selected card based on selection order
  const getCardRegisterNumber = (cardId: string): number | null => {
    const selectedCards = playerHand.filter(card => card.selected)
    const cardIndex = selectedCards.findIndex(card => card.id === cardId)
    return cardIndex >= 0 ? cardIndex + 1 : null
  }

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

  const selectedCount = playerHand.filter(card => card.selected).length

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color: playerColor }}>
        Your Hand (Player {playerId})
      </h3>
      <div style={{ 
        display: "flex", 
        flexWrap: "nowrap", 
        gap: "var(--space-2)",
        overflowX: "auto",
        paddingBottom: "var(--space-2)"
      }}>
        {playerHand.map((card) => {
          const isFlipped = flippedCards.has(card.id)
          return (
            <div
              key={card.id}
              className="card card-elevated cursor-pointer"
              style={{
                height: "100px",
                flex: "0 0 auto",
                minHeight: "150px",
                minWidth: "140px",
                position: "relative",
                backgroundColor: card.selected 
                  ? `${playerColor}20` 
                  : "var(--color-bg-card)",
                border: card.selected 
                  ? `2px solid ${playerColor}` 
                  : "1px solid var(--color-border)",
                transition: "all var(--transition-base)",
                transform: card.selected ? "scale(1.02)" : "scale(1)",
                opacity: card.selected ? 0.9 : 1,
                overflow: "hidden",
                perspective: "1000px",
              }}
            >
              {/* Card Front */}
              <div
                onClick={() => !card.selected && onCardSelect(card.id)}
                style={{
                  cursor: card.selected ? "not-allowed" : "pointer",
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
                  padding: "var(--space-1)",
                  boxSizing: "border-box",
                }}
              >
                <div style={{
                  fontSize: "32px",
                  marginBottom: "4px",
                }}>
                  {card.icon}
                </div>
                <h4 className="text-xs text-primary text-center" style={{ 
                  margin: "0",
                  fontWeight: "var(--font-weight-semibold)",
                  fontSize: "16px",
                  lineHeight: "1.2"
                }}>
                  {card.name}
                </h4>
                
                {/* Register number for selected cards */}
                {card.selected && (
                  <div style={{
                    position: "absolute",
                    top: "var(--space-1)",
                    left: "var(--space-1)",
                    width: "18px",
                    height: "18px",
                    backgroundColor: playerColor,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    color: "var(--color-text-inverse)",
                    fontWeight: "var(--font-weight-bold)",
                    border: "2px solid var(--color-bg-primary)"
                  }}>
                    {getCardRegisterNumber(card.id)}
                  </div>
                )}
                
                {/* Priority number */}
                <div style={{
                  position: "absolute",
                  top: "var(--space-1)",
                  right: "var(--space-1)",
                  fontSize: "10px",
                  color: "var(--color-text-secondary)",
                  fontWeight: "var(--font-weight-bold)"
                }}>
                  {card.priority}
                </div>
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
                  padding: "var(--space-1)",
                  backgroundColor: "var(--color-bg-secondary)",
                  boxSizing: "border-box",
                }}
              >
                <p className="text-xs text-secondary text-center" style={{ 
                  margin: "0 0 4px 0",
                  lineHeight: "1.2",
                  fontSize: "14px"
                }}>
                  {card.description}
                </p>
              </div>

              {/* Info button */}
              <button
                onClick={(e) => toggleCardFlip(card.id, e)}
                style={{
                  position: "absolute",
                  bottom: "var(--space-1)",
                  right: "var(--space-1)",
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  backgroundColor: playerColor,
                  border: "none",
                  color: "var(--color-text-inverse)",
                  fontSize: "12px",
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
      <div style={{ 
        marginTop: "var(--space-4)", 
        textAlign: "center",
        color: "var(--color-text-secondary)"
      }}>
        Selected: {selectedCount}/5 cards
        {selectedCount < 5 && (
          <div style={{ 
            marginTop: "var(--space-1)",
            fontSize: "12px",
            color: "var(--color-text-secondary)",
            fontStyle: "italic"
          }}>
            Missing cards will be auto-selected at execution
          </div>
        )}
        {selectedCount > 0 && (
          <div style={{ 
            marginTop: "var(--space-2)",
            fontSize: "14px",
            color: "var(--color-text-primary)"
          }}>
            Programming Order: {playerHand
              .filter(card => card.selected)
              .map((card, index) => `${index + 1}. ${card.name}`)
              .join(', ')
            }
          </div>
        )}
        {selectedCount > 0 && (
          <div style={{ 
            marginTop: "var(--space-1)",
            fontSize: "12px",
            color: "var(--color-text-secondary)",
            fontStyle: "italic"
          }}>
            Selected cards cannot be deselected
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { type HandCard } from "@/types/cards"
import { BoardPlayer, Colour } from "@/types/api"

/**
 * Authors:
 * Oscar Cronvall, s252241
 */

interface RegisterAreaProps {
  activePlayer: BoardPlayer | null
  registerSlots: (HandCard | null)[]
  onCardDrop: (cardId: string, slotIndex: number) => void
  onCardRemove: (slotIndex: number) => void
  onCardReorder: (fromSlot: number, toSlot: number) => void
}

export default function RegisterArea({
  activePlayer,
  registerSlots,
  onCardDrop,
  onCardRemove,
  onCardReorder
}: RegisterAreaProps) {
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

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, slotIndex: number) => {
    e.preventDefault()
    const cardId = e.dataTransfer.getData('text/plain')
    if (cardId) {
      onCardDrop(cardId, slotIndex)
    }
  }

  const handleSlotDragStart = (e: React.DragEvent, slotIndex: number) => {
    const card = registerSlots[slotIndex]
    if (card) {
      e.dataTransfer.setData('text/plain', card.id)
      e.dataTransfer.setData('application/slot-index', slotIndex.toString())
      e.dataTransfer.effectAllowed = 'move'
    }
  }

  const handleSlotDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleSlotDrop = (e: React.DragEvent, targetSlotIndex: number) => {
    e.preventDefault()
    const sourceSlotIndex = parseInt(e.dataTransfer.getData('application/slot-index'))
    if (!isNaN(sourceSlotIndex) && sourceSlotIndex !== targetSlotIndex) {
      onCardReorder(sourceSlotIndex, targetSlotIndex)
    }
  }

  const handleCardRemove = (slotIndex: number, e: React.MouseEvent) => {
    e.stopPropagation()
    onCardRemove(slotIndex)
  }

  return (
    <div className="card" style={{ marginBottom: "var(--space-6)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color: playerColor }}>
        Programming Register
      </h3>
      <div style={{
        display: "flex",
        gap: "var(--space-2)",
        justifyContent: "center",
        flexWrap: "wrap"
      }}>
        {registerSlots.map((card, slotIndex) => (
          <div
            key={slotIndex}
            className="card card-elevated"
            style={{
              width: "var(--card-width)",
              height: "var(--card-height)",
              minHeight: "var(--card-height)",
              position: "relative",
              backgroundColor: card
                ? `${playerColor}20`
                : "var(--color-bg-secondary)",
              border: card
                ? `2px solid ${playerColor}`
                : `2px dashed ${playerColor}40`,
              borderRadius: "8px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: card ? "grab" : "default",
              transition: "all var(--transition-base)",
              opacity: card ? 1 : 0.6,
            }}
            draggable={!!card}
            onDragStart={(e) => handleSlotDragStart(e, slotIndex)}
            onDragOver={card ? handleSlotDragOver : handleDragOver}
            onDrop={(e) => card ? handleSlotDrop(e, slotIndex) : handleDrop(e, slotIndex)}
          >
            {/* Slot number */}
            <div style={{
              position: "absolute",
              top: "var(--space-1)",
              left: "var(--space-1)",
              width: "20px",
              height: "20px",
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
              {slotIndex + 1}
            </div>

            {card ? (
              <>
                {/* Card content */}
                <div style={{
                  fontSize: "20px",
                  marginBottom: "4px",
                }}>
                  {card.icon}
                </div>
                <h4 className="text-xs text-primary text-center" style={{
                  margin: "0",
                  fontWeight: "var(--font-weight-semibold)",
                  fontSize: "12px",
                  lineHeight: "1.2"
                }}>
                  {card.name}
                </h4>

                {/* Remove button */}
                <button
                  onClick={(e) => handleCardRemove(slotIndex, e)}
                  style={{
                    position: "absolute",
                    top: "var(--space-1)",
                    right: "var(--space-1)",
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    backgroundColor: "var(--color-error)",
                    border: "none",
                    color: "var(--color-text-inverse)",
                    fontSize: "10px",
                    fontWeight: "var(--font-weight-bold)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 10,
                  }}
                  title="Remove card"
                >
                  ×
                </button>
              </>
            ) : (
              <div style={{
                color: "var(--color-text-secondary)",
                fontSize: "12px",
                textAlign: "center",
                fontStyle: "italic"
              }}>
                Drop card here
              </div>
            )}
          </div>
        ))}
      </div>
      <div style={{
        marginTop: "var(--space-4)",
        textAlign: "center",
        color: "var(--color-text-secondary)",
        fontSize: "14px"
      }}>
        Drag cards from your hand to program your robot&apos;s moves
      </div>
    </div>
  )
}

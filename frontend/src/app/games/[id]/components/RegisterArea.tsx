"use client"

import { type HandCard } from "@/types/cards"
import { BoardPlayer, Colour } from "@/types/api"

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
    <div className="card" style={{ marginBottom: "var(--space-4)", padding: "var(--space-3)" }}>
      <h3 className="text-semibold" style={{ marginBottom: "var(--space-2)", color: playerColor, fontSize: "var(--text-sm)" }}>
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
              width: "clamp(95px, 7vw, 115px)",
              height: "clamp(115px, 8.5vw, 140px)",
              minHeight: "clamp(115px, 8.5vw, 140px)",
              position: "relative",
              backgroundColor: card
                ? `${playerColor}20`
                : "var(--color-bg-secondary)",
              border: card
                ? `2px solid ${playerColor}`
                : `2px dashed ${playerColor}40`,
              borderRadius: "var(--radius-md)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: card ? "grab" : "default",
              transition: "all var(--transition-base)",
              opacity: card ? 1 : 0.6,
              padding: "clamp(4px, 0.5vw, 8px)",
            }}
            draggable={!!card}
            onDragStart={(e) => handleSlotDragStart(e, slotIndex)}
            onDragOver={card ? handleSlotDragOver : handleDragOver}
            onDrop={(e) => card ? handleSlotDrop(e, slotIndex) : handleDrop(e, slotIndex)}
          >
            {/* Slot number */}
            <div style={{
              position: "absolute",
              top: "clamp(2px, 0.3vw, 4px)",
              left: "clamp(2px, 0.3vw, 4px)",
              width: "clamp(16px, 1.2vw, 20px)",
              height: "clamp(16px, 1.2vw, 20px)",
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
              {slotIndex + 1}
            </div>

            {card ? (
              <>
                {/* Card content */}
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

                {/* Remove button */}
                <button
                  onClick={(e) => handleCardRemove(slotIndex, e)}
                  style={{
                    position: "absolute",
                    top: "clamp(2px, 0.3vw, 4px)",
                    right: "clamp(2px, 0.3vw, 4px)",
                    width: "clamp(14px, 1.1vw, 18px)",
                    height: "clamp(14px, 1.1vw, 18px)",
                    borderRadius: "50%",
                    backgroundColor: "var(--color-error)",
                    border: "none",
                    color: "var(--color-text-inverse)",
                    fontSize: "clamp(9px, 0.7vw, 11px)",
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
                fontSize: "clamp(10px, 0.8vw, 12px)",
                textAlign: "center",
                fontStyle: "italic"
              }}>
                Drop card
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

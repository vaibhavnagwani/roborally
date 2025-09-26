"use client"

import React from 'react'

export type Card = {
  id: string
  name: string
  steps?: number
}

// Card pool matches the requested types and labels.
const CARD_POOL: Card[] = [
  { id: 'move1', name: 'MOVE 1', steps: 1 },
  { id: 'move2', name: 'MOVE 2', steps: 2 },
  { id: 'move3', name: 'MOVE 3', steps: 3 },
  { id: 'turn_right', name: 'TURN RIGHT' },
  { id: 'turn_left', name: 'TURN LEFT' },
  { id: 'u_turn', name: 'U-TURN' },
  { id: 'move_back', name: 'MOVE BACK', steps: 1 },
  { id: 'again', name: 'AGAIN' },
]

function randChoice<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateNine(): Card[] {
  const res: Card[] = []
  for (let i = 0; i < 9; i++) {
    const c = randChoice(CARD_POOL)
    // create unique slot id
    res.push({ ...c, id: `${c.id}-${i}` })
  }
  return res
}

type Props = {
  available?: Card[]
  onPick?: (card: Card, slotIndex: number) => void
  onClearSlot?: (slotIndex: number) => void
  color?: string
  textColor?: string
  btnClass?: string
}

export default function ProgrammingCards({ available, onPick, onClearSlot, color = "var(--color-accent-blue)", textColor = "white", btnClass = "btn btn-primary" }: Props) {
  const [nine, setNine] = React.useState<Card[]>(() => available ?? generateNine())

  // Keep internal pool in sync with the active player's available prop
  React.useEffect(() => {
    if (available) setNine(available)
  }, [available])

  const pickCard = (card: Card, index: number) => {
    if (onPick) onPick(card, index)
    // empty the slot locally
    setNine(prev => prev.map((c, i) => (i === index ? { id: `empty-${index}`, name: 'Empty' } : c)))
  }

  return (
    <div>
      <h4 style={{ color }}>{"Available Cards"}</h4>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {nine.map((c, i) => (
          <div key={c.id} className="card card-elevated" style={{ padding: 8, minWidth: 100 }}>
            <div style={{ fontWeight: 700, color }}>{c.name}</div>
            <div style={{ marginTop: 8 }}>
              {c.name !== 'Empty' ? (
                <button className={btnClass} style={{ color: textColor, fontWeight: 600 }} onClick={() => pickCard(c, i)}>Pick</button>
              ) : (
                <button className="btn" disabled>Empty</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import Board from "../board"
import Figure from "../pion"
import { Player, createPlayers, defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard, type ProgrammingCard } from "../mocks/cards"
// import { GameBoard, PlayerSelector, RobotControls, PlayerHand, ExecuteButton } from "./components"
import ProgrammingCards, { Card, generateNine } from "../programmingCards"

export default function Gamify() {
  const { gameID, boardSpace, playerNumber } = defaultGameVariable

  const [board] = useState<Board>(new Board(boardSpace, [1, 1]))
  const cols = board.boardSpace[0]
  const rows = board.boardSpace[1]
  const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(playerNumber, boardSpace)
  )
  const [playerHands, setPlayerHands] = useState<Record<string, Card[]>>(() => {
    const obj: Record<string, Card[]> = {}
    for (const p of createPlayers(playerNumber, boardSpace)) obj[p.id] = []
    return obj
  })

  // availableCards is now per-player: each player has their own 9-card pool
  const [availableCards, setAvailableCards] = useState<Record<string, Card[]>>(() => {
    const obj: Record<string, Card[]> = {}
    for (const p of createPlayers(playerNumber, boardSpace)) obj[p.id] = generateNine()
    return obj
  })
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [programmingCards, setProgrammingCards] = useState<ProgrammingCard[]>([])

  // Initialize player hand when active player changes
  useEffect(() => {
    if (activePlayerId) {
      const hand = cardService.getPlayerHand(activePlayerId)
      setPlayerHand(hand)
    }
  }, [activePlayerId])

  const updatePlayer = (id: string, newPion: Figure) => {
    setPlayers(prev =>
      prev.map(p => (p.id === id ? { ...p, pion: newPion } : p))
    )
  }

  const handleMove = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player) return
    player.pion.move_button()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const handleOrientation = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player) return
    player.pion.rotateRight()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const handlePickCard = (card: Card, slotIndex: number) => {
    if (!activePlayerId) return
    setPlayerHands(prev => {
      const copy = { ...prev }
      if (copy[activePlayerId].length >= 5) return prev
      copy[activePlayerId] = [...copy[activePlayerId], card]
      return copy
    })
    setAvailableCards(prev => {
      const copy = { ...prev }
      const pool = copy[activePlayerId] ?? []
      // Clear picked slot
      let newPool = pool.map((c, i) => (i === slotIndex ? { id: `empty-${slotIndex}`, name: 'Empty' } : c))
      // If 5 cards selected, empty all remaining
      const handLen = playerHands[activePlayerId]?.length ?? 0
      if (handLen === 4) { // after this pick, will be 5
        newPool = newPool.map((c) => c.name === 'Empty' ? c : { id: c.id, name: 'Empty' })
      }
      copy[activePlayerId] = newPool
      return copy
    })
  }

  const handleClearProgramming = (playerId: string) => {
    setPlayerHands(prev => ({ ...prev, [playerId]: [] }))
  }

  // Execute programming: play all players' cards in order player1:5, player2:5, then player3:5 ... per round
  const handleExecute = async () => {
    const playersCopy = players.map(p => ({ ...p, pion: Object.assign(Object.create(Object.getPrototypeOf(p.pion)), p.pion) }))

    // helper to build occupied set excluding moving player's position
    const getOccupied = (excludePlayerId?: string) => {
      const s = new Set<string>()
      for (const pl of playersCopy) {
        if (pl.id === excludePlayerId) continue
        s.add(`${pl.pion.position[0]},${pl.pion.position[1]}`)
      }
      return s
    }

    // For each player, execute all their selected cards in order before moving to the next player
    for (const pl of playersCopy) {
      const hand = playerHands[pl.id] ?? []
      for (let round = 0; round < hand.length; round++) {
        const card = hand[round]
        if (!card || card.name === 'Empty') continue

        const occupiedBefore = getOccupied(pl.id)

        // apply card according to new types
        const baseId = card.id.split('-')[0] // e.g., move1-3 -> move1
        if (baseId === 'move1' || baseId === 'move2' || baseId === 'move3') {
          const steps = card.steps ?? 1
          pl.pion.moveSteps(steps, occupiedBefore)
        } else if (baseId === 'turn_left') {
          // rotate left, do not move
          pl.pion.rotateLeft()
        } else if (baseId === 'turn_right') {
          pl.pion.rotateRight()
        } else if (baseId === 'u_turn') {
          pl.pion.rotate180()
        } else if (baseId === 'move_back') {
          // move back without changing orientation
          pl.pion.moveBackward(card.steps ?? 1, occupiedBefore)
        } else if (baseId === 'again') {
          // AGAIN: replay previous register (round-1) for this player
          if (round === 0) {
          } else {
            const prevCard = hand[round - 1]
            if (prevCard && prevCard.name !== 'Empty') {
              const prevBase = prevCard.id.split('-')[0]
              if (prevBase === 'move1' || prevBase === 'move2' || prevBase === 'move3') {
                pl.pion.moveSteps(prevCard.steps ?? 1, occupiedBefore)
              } else if (prevBase === 'turn_left') {
                pl.pion.rotateLeft()
              } else if (prevBase === 'turn_right') {
                pl.pion.rotateRight()
              } else if (prevBase === 'u_turn') {
                pl.pion.rotate180()
              } else if (prevBase === 'move_back') {
                pl.pion.moveBackward(prevCard.steps ?? 1, occupiedBefore)
              }
            }
          }
        }

        updatePlayer(pl.id, pl.pion)
        // small delay so animation can be perceived
        await new Promise(r => setTimeout(r, 200))
      }
    }

    // clear programming after execution
    const cleared: Record<string, Card[]> = {}
    for (const k of Object.keys(playerHands)) cleared[k] = []
    setPlayerHands(cleared)
    // clear all remaining unselected cards for each player
    setAvailableCards(prev => {
      const copy: Record<string, Card[]> = {}
      for (const k of Object.keys(prev)) {
        copy[k] = prev[k].map((c, i) => ({ id: `empty-${i}`, name: 'Empty' }))
      }
      return copy
    })
    // regenerate each player's available cards for next turn
    setTimeout(() => {
      setAvailableCards(prev => {
        const copy: Record<string, Card[]> = {}
        for (const k of Object.keys(prev)) copy[k] = generateNine()
        return copy
      })
    }, 500)
  }

  const handleCardSelect = (cardId: string) => {
    if (!activePlayerId) return
    
    const selectedCount = playerHand.filter(card => card.selected).length
    const isSelected = playerHand.find(card => card.id === cardId)?.selected
    
    // Allow selection if card is not selected and we have less than 5 selected cards
    if (!isSelected && selectedCount < 5) {
      const updatedHand = cardService.selectCard(playerHand, cardId)
      setPlayerHand(updatedHand)
    } else if (isSelected) {
      // Deselect the card
      const updatedHand = cardService.deselectCard(playerHand, cardId)
      setPlayerHand(updatedHand)
    }
  }


  const handleExecuteCards = () => {
    if (!activePlayerId) return
    
    const selectedCards = cardService.getSelectedCards(activePlayerId)
    const programming = cardService.getProgrammingCards(selectedCards)
    setProgrammingCards(programming)
    
    // Here you would typically execute the programming cards
    console.log('Executing programming cards:', programming)
  }

  const activePlayer = players.find(p => p.id === activePlayerId) || null

  // Assign unique colors from styleguide
  const playerColors = [
    "var(--color-accent-blue)",
    "var(--color-accent-green)",
    "var(--color-accent-yellow)",
    "var(--color-accent-teal)",
  ];
  const playerBtnClasses = [
    "btn btn-primary",
    "btn btn-success",
    "btn btn-warning",
    "btn btn-error",
    "btn btn-secondary"
  ];
  // Unique color for execute button
  const executeColor = "var(--color-accent-teal)";
  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white";
    if (bg.includes("yellow") || bg.includes("orange") || bg.includes("teal")) return "black";
    return "white";
  }

  // refactor: should be removed.
  const getRotation = (orientation: number) => {
    const rotationMap = ["rotate(180deg)", "rotate(90deg)", "rotate(0deg)", "rotate(-90deg)"]
    return rotationMap[orientation] || "rotate(0deg)"
  }

  return (
    <div className="container" style={{
      minHeight: "100vh",
      padding: "var(--space-6) var(--space-2)",
      maxWidth: "1400px",
    }}>
      {/* Game Board */}
      <div className="flex flex-center" style={{ marginBottom: "var(--space-8)" }}>
        <div className="card card-metallic" style={{ padding: "var(--space-2)" }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 65px)`,
            gridTemplateRows: `repeat(${rows}, 65px)`,
            gap: "2px",
            backgroundColor: "var(--color-bg-primary)",
            padding: "var(--space-2)",
            borderRadius: "var(--radius-md)",
            border: "2px solid var(--color-border-accent)",
          }}>
            {[...Array(rows * cols)].map((_val, index) => {
              const x = index % cols
              const y = Math.floor(index / cols)

              const playerHere = players.find(
                p => p.pion.position[0] === x && p.pion.position[1] === y
              );
              const colorIdx = playerHere ? parseInt(playerHere.id, 10) - 1 : 0;
              const robotColor = playerHere ? playerColors[colorIdx % playerColors.length] : "var(--color-bg-secondary)";
              const robotBorder = playerHere ? `2px solid ${robotColor}` : "1px solid var(--color-border)";
              return (
                <div
                  key={index}
                  className="card"
                  style={{
                    width: 65,
                    height: 65,
                    padding: "var(--space-1)",
                    backgroundColor: playerHere ? robotColor : "var(--color-bg-secondary)",
                    border: robotBorder,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all var(--transition-base)",
                    boxShadow: playerHere ? "var(--shadow-glow)" : "var(--shadow-sm)",
                  }}
                >
                  {playerHere && (
                    <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation) }}>
                      <polygon points="16,4 28,28 4,28" fill={robotColor} stroke={getTextColor(robotColor)} strokeWidth="4" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Player Selector */}
      <div style={{ marginBottom: "var(--space-6)", display: "flex", gap: "10px" }}>
        {players.map((p, idx) => {
          const color = playerColors[idx % playerColors.length];
          return (
            <button
              key={p.id}
              onClick={() => setActivePlayerId(p.id)}
              className={playerBtnClasses[idx % playerBtnClasses.length] + (activePlayerId === p.id ? "" : " btn-outline")}
              style={{
                background: color,
                color: getTextColor(color),
                fontWeight: 600,
                opacity: activePlayerId === p.id ? 1 : 0.7,
              }}
            >
              Player {p.id}
            </button>
          );
        })}
      </div>

      {/* Controls for active player */}
      {players
        .filter(p => p.id === activePlayerId)
        .map((p, idx) => {
          let colorIdx = idx;
          if (p.id === "4") colorIdx = 3;
          const color = playerColors[colorIdx % playerColors.length];
          const textColor = getTextColor(color);
          return (
            <div key={p.id} className="card" style={{ marginBottom: "var(--space-6)" }}>
              <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color }}>
                Robot Controls (Player {p.id})
              </h3>
              <div className="grid grid-2 gap-medium">
                <button
                  onClick={() => handleMove(p.id)}
                  className={playerBtnClasses[colorIdx % playerBtnClasses.length] + " btn-lg"}
                  style={{ background: color, color: textColor, fontWeight: 600 }}
                >
                  Move Forward
                </button>
                <button
                  onClick={() => handleOrientation(p.id)}
                  className={playerBtnClasses[colorIdx % playerBtnClasses.length] + " btn-lg"}
                  style={{ background: color, color: textColor, fontWeight: 600 }}
                >
                  Rotate Right
                </button>
              </div>
            </div>
          );
        })}

      {/* Programming Cards */}
      <div className="card" style={{ marginBottom: "var(--space-6)" }}>
        <h3 className="text-semibold" style={{ marginBottom: "var(--space-4)", color: activePlayerId === "4" ? playerColors[3] : activePlayerId ? (() => {
          const idx = players.findIndex(p => p.id === activePlayerId);
          return playerColors[idx % playerColors.length];
        })() : "var(--color-text-primary)" }}>
          Programming Cards
        </h3>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}>
            {activePlayerId ? (
              <ProgrammingCards
                available={availableCards[activePlayerId]}
                onPick={handlePickCard}
                color={(() => {
                  const idx = players.findIndex(p => p.id === activePlayerId);
                  return playerColors[idx % playerColors.length];
                })()}
                textColor={(() => {
                  const idx = players.findIndex(p => p.id === activePlayerId);
                  return getTextColor(playerColors[idx % playerColors.length]);
                })()}
                btnClass={(() => {
                  const idx = players.findIndex(p => p.id === activePlayerId);
                  return playerBtnClasses[idx % playerBtnClasses.length];
                })()}
              />
            ) : (
              <div style={{ color: '#888', padding: 24, textAlign: 'center' }}>Select a player to see available cards.</div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ color: activePlayerId === "4" ? playerColors[3] : activePlayerId ? (() => {
              const idx = players.findIndex(p => p.id === activePlayerId);
              return playerColors[idx % playerColors.length];
            })() : "var(--color-text-primary)" }}>
              Programming Slots (Player {activePlayerId ?? '—'})
            </h4>
            <div style={{ display: 'flex', gap: 8 }}>
              {[0,1,2,3,4].map(i => (
                <div key={i} className="card card-elevated" style={{ padding: 12, minWidth: 120 }}>
                  <div style={{ fontWeight: 700 }}>{i+1}</div>
                  <div style={{ marginTop: 8 }}>
                    {activePlayerId && playerHands[activePlayerId] && playerHands[activePlayerId][i]
                      ? <div>{playerHands[activePlayerId][i].name}</div>
                      : <div style={{ color: '#888' }}>Empty</div>
                    }
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8 }}>
              {activePlayerId && <button className="btn" style={{ background: activePlayerId ? (() => {
                const idx = players.findIndex(p => p.id === activePlayerId);
                return playerColors[idx % playerColors.length];
              })() : undefined, color: activePlayerId ? getTextColor(playerColors[players.findIndex(p => p.id === activePlayerId) % playerColors.length]) : undefined }} onClick={() => handleClearProgramming(activePlayerId)}>Clear</button>}
            </div>
          </div>
        </div>
      </div>

      {/* Execute Button */}
      <div className="text-center">
        <button className="btn btn-xl" onClick={handleExecute}
          style={{ background: executeColor, color: "black", fontWeight: 700, borderRadius: "8px", boxShadow: "0 0 8px 2px rgba(255,140,0,0.3)" }}>
          Execute Programming Cards
        </button>
      </div>
    </div>
  )
}

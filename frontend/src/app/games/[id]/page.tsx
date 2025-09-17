"use client"

import { useState } from "react"
import Figure from "../pion"
import Board from "../board"
import { Player, createPlayers } from "../players"
import { defaultGameVariable } from "../manipulate_"

export default function Gamify() {
  const { gameID, boardSpace, playerNumber } = defaultGameVariable

  const [board] = useState<Board>(new Board(boardSpace, [1, 1]))

  const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(playerNumber, boardSpace)
  )

  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)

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
    player.pion.change_orientation()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const rows = board.boardSpace[1]
  const cols = board.boardSpace[0]

  const getRotation = (orientation: number) => {
    const rotationMap = ["rotate(180deg)", "rotate(90deg)", "rotate(0deg)", "rotate(-90deg)"]
    return rotationMap[orientation] || "rotate(0deg)"
  }

  return (
    <div
      className="container"
      style={{
        minHeight: "100vh",
        padding: "var(--space-6) var(--space-2)",
        maxWidth: "1400px",
      }}
    >
      {/* Game Board */}
      <div className="flex flex-center" style={{ marginBottom: "var(--space-8)" }}>
        <div className="card card-metallic" style={{ padding: "var(--space-2)" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${cols}, 65px)`,
              gridTemplateRows: `repeat(${rows}, 65px)`,
              gap: "2px",
              backgroundColor: "var(--color-bg-primary)",
              padding: "var(--space-2)",
              borderRadius: "var(--radius-md)",
              border: "2px solid var(--color-border-accent)",
            }}
          >
            {[...Array(rows * cols)].map((_val, index) => {
              const x = index % cols
              const y = Math.floor(index / cols)

              const playerHere = players.find(
                p => p.pion.position[0] === x && p.pion.position[1] === y
              )

              return (
                <div
                  key={index}
                  className="card"
                  style={{
                    width: 65,
                    height: 65,
                    padding: "var(--space-1)",
                    backgroundColor: playerHere
                      ? "var(--color-robot-purple-light)"
                      : "var(--color-bg-secondary)",
                    border: playerHere
                      ? "2px solid var(--color-robot-purple)"
                      : "1px solid var(--color-border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all var(--transition-base)",
                    boxShadow: playerHere
                      ? "var(--shadow-glow)"
                      : "var(--shadow-sm)",
                  }}
                >
                  {playerHere && (
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderLeft: "10px solid transparent",
                        borderRight: "10px solid transparent",
                        borderBottom: "15px solid var(--color-robot-purple)",
                        transform: getRotation(playerHere.pion.orientation),
                        filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
                      }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Player Selector */}
      <div className="card" style={{ marginBottom: "var(--space-6)" }}>
        <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
          Select Player
        </h3>
        <div className="flex gap-small">
          {players.map(p => (
            <button
              key={p.id}
              onClick={() => setActivePlayerId(p.id)}
              className="btn"
              style={{
                background:
                  activePlayerId === p.id
                    ? "var(--color-accent-blue)"
                    : "var(--color-bg-secondary)",
                color: "white",
              }}
            >
              Player {p.id}
            </button>
          ))}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="card" style={{ marginBottom: "var(--space-6)" }}>
        <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
          Robot Controls (dev purposes)
        </h3>
        <div className="grid grid-2 gap-medium">
          <button
            onClick={() => activePlayerId && handleMove(activePlayerId)}
            className="btn btn-primary btn-lg"
          >
            Move Forward
          </button>
          <button
            onClick={() => activePlayerId && handleOrientation(activePlayerId)}
            className="btn btn-secondary btn-lg"
          >
            Rotate Right
          </button>
        </div>
      </div>

      {/* Programming Cards */}
      <div className="card" style={{ marginBottom: "var(--space-6)" }}>
        <h3 className="text-semibold text-primary" style={{ marginBottom: "var(--space-4)" }}>
          Programming Cards
        </h3>
        <div className="grid grid-3 gap-medium">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="card card-elevated cursor-pointer"
              style={{
                height: "120px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "var(--color-bg-card)",
                transition: "all var(--transition-base)",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "var(--color-accent-blue)",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "var(--space-2)",
                  color: "var(--color-text-inverse)",
                  fontWeight: "var(--font-weight-bold)",
                }}
              >
                {i + 1}
              </div>
              <p className="text-small text-secondary text-center">Card {i + 1}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Execute Button */}
      <div className="text-center">
        <button className="btn btn-robot btn-xl">
          Execute Programming Cards
        </button>
      </div>
    </div>
  )
}

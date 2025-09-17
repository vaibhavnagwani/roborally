"use client"

import { useState } from "react"
import Figure from "../pion"
import Board from "../board"
import {Player, createPlayers, defaultGameVariable} from "../manipulate_"

export default function Gamify() {

    const { gameID, boardSpace, playerNumber } = defaultGameVariable

    const gameId = gameID

    let BoardSpace: [number, number] = boardSpace
    const [board] = useState<Board>(new Board(BoardSpace, [1, 1]))

    const numPlayers = playerNumber
    const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(numPlayers, BoardSpace))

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
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "#f5f5f5",
      color: "black",
      padding: "2rem",
    }}>
      <h1>Game {gameId}</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 60px)`,
          gridTemplateRows: `repeat(${rows}, 60px)`,
          gap: "1px",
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
              style={{
                width: 60,
                height: 60,
                border: "1px solid black",
                background: playerHere ? "#fdd" : "#eee",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {playerHere && (
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: "10px solid transparent",
                    borderRight: "10px solid transparent",
                    borderBottom: "15px solid red",
                    transform: getRotation(playerHere.pion.orientation),
                  }}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Player Selector */}
      <div style={{
        marginTop: 20,
        display: "flex",
        gap: "10px"
      }}>
        {players.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePlayerId(p.id)}
            style={{
              background: activePlayerId === p.id ? "blue" : "lightgray",
              color: "white",
              padding: "10px",
              borderRadius: "5px",
              cursor: "pointer",
            }}
          >
            Player {p.id}
          </button>
        ))}
      </div>

      {players
        .filter(p => p.id === activePlayerId)
        .map(p => (
          <div key={p.id} style={{ marginTop: 20, textAlign: "center" }}>
            <div>
              OBJECT {p.id} at ({p.pion.position[0]}, {p.pion.position[1]}) <br />
              Facing: {
                p.pion.orientation === 0 ? "Down" :
                p.pion.orientation === 1 ? "Right" :
                p.pion.orientation === 2 ? "Up" :
                p.pion.orientation === 3 ? "Left" : "Unknown"
              }
            </div>

            <div style={{
              marginTop: 20,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
              background: "#ddd",
              padding: "1rem",
              borderRadius: "12px",
            }}>
              <button onClick={() => handleMove(p.id)} style={{
                background: "black",
                color: "white",
                padding: "10px",
                borderRadius: "5px",
                cursor: "pointer",
              }}>
                Move
              </button>
              <button onClick={() => handleOrientation(p.id)} style={{
                background: "gray",
                color: "white",
                padding: "10px",
                borderRadius: "5px",
                cursor: "pointer",
              }}>
                Rotate
              </button>
            </div>
          </div>
        ))}

      <div style={{ marginTop: 20 }}>
        <button style={{
          background: "red",
          color: "white",
          padding: "10px 20px",
          borderRadius: "8px",
          border: "1px solid black",
          cursor: "pointer",
        }}>
          Execute Programming Card
        </button>
      </div>

      <div style={{
        marginTop: 20,
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1rem",
        width: "100%",
        maxWidth: "600px",
      }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            border: "1px solid black",
            height: "100px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "white",
          }}>
            Card Number {i + 1}
          </div>
        ))}
      </div>
    </div>
  )
}

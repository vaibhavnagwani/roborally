"use client"

import { Board, BoardPlayer, Direction, Colour, BoardElement } from "@/types/api"
import ConveyorTile from "./BoardConveyor"
import BoardLaser from "./BoardLaser"
import BoardWall from "./BoardWall"
import BoardEnergyCube from "./BoardEnergyCube"
import BoardGear from "./BoardGear"
import BoardPlayerVisual from "./BoardPlayerVisual"
import BoardLimit from "./BoardLimit"
import CheckpointTile from "./BoardCheckpoint"
import RebootTokenTile from "./BoardRebootToken"
import PriorityAntennaTile from "./BoardAntenna"



interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
}

export default function GameBoard({ board, players }: GameBoardProps) {
  const rows = board?.height ?? 10
  const cols = board?.width ?? 10

  // SANITY TO KEEP IT ON THE TOP LEFT
  const spaces = (board?.spaces ?? []).sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });


  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
    PINK: "var(--color-accent-pink)",
    PURPLE: "var(--color-accent-purple)",
  }

  const getRotation = (orientation?: Direction) => {
    const map: Record<Direction, string> = {
      SOUTH: "rotate(0deg)",
      EAST: "rotate(90deg)",
      NORTH: "rotate(180deg)",
      WEST: "rotate(-90deg)",
    }
    return map[orientation ?? "SOUTH"]
  }

  const renderElement = (element: BoardElement) => {
    switch (element.type) {
      case "player": {
        const player = players.find(p => p.id === element.id || p.user?.id === element.userId)
        const color = (player?.color as Colour) ?? "BLUE"
        const heading = (player?.heading as Direction) ?? "EAST"

        return <BoardPlayerVisual color={color} heading={heading} />
      }

      case "conveyor": // Modeled
        return <ConveyorTile direction={element.direction ?? "NORTH"} />

      case "wall": // Modelled
        return <BoardWall wallPositions={element.wallPosition ?? "NORTH"} />

      case "energy_cube":
        return <BoardEnergyCube />

      case "gear":
        return <BoardGear />

      case "laser":
        return <BoardLaser direction={element.direction ?? "NORTH"} />

      case "checkpoint":
        const number = element.number ?? 1
        return <CheckpointTile number={number} />

      case "reboot_token":
        return <RebootTokenTile />

      case "priority_antenna":
        return <PriorityAntennaTile />

      default:
        return null
    }
  }

  return (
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
          {spaces.map((space, i) => (
            <div
              key={`${space.x}-${space.y}-${i}`}
              className="card"
              style={{
                width: 65,
                height: 65,
                backgroundColor: "var(--color-bg-secondary)",
                border: "1px solid var(--color-border)",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {space.x === 2 && <BoardLimit x={space.x} y={space.y} />}
              {space.elements?.map((el, j) => (
                <div key={j}>{renderElement(el)}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

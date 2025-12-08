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
  activePlayer: BoardPlayer | null
}

export default function GameBoard({ board, players, activePlayer }: GameBoardProps) {
  const rows = board?.height ?? 10
  const cols = board?.width ?? 10

  // SANITY TO KEEP IT ON THE TOP LEFT
  const spaces = (board?.spaces ?? []).sort((a, b) => {
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });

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
        return null

      case "gear":
        return <BoardGear />

      case "laser":
        return <BoardLaser direction={element.direction ?? "NORTH"} />

      case "checkpoint":
        const number = element.number ?? 1
        return <CheckpointTile number={number} activePlayer={activePlayer} />

      case "reboot_token":
        return <RebootTokenTile />

      case "priority_antenna":
        return <PriorityAntennaTile />

      default:
        return null
    }
  }

  return (
    <div style={{ marginBottom: "var(--space-6)" }}>
      <div
        style={{
          padding: "var(--space-2)",
          background: "var(--color-bg-card)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-card)",
          border: "1px solid var(--color-border)",
          display: "inline-block",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, var(--board-tile-size))`,
            gridTemplateRows: `repeat(${rows}, var(--board-tile-size))`,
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
              style={{
                width: "var(--board-tile-size)",
                height: "var(--board-tile-size)",
                backgroundColor: "var(--color-bg-secondary)",
                border: "1px solid var(--color-border)",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "var(--shadow-sm)",
                borderRadius: "var(--radius-md)",
              }}
            >
              {space.x === 2 && <BoardLimit />}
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

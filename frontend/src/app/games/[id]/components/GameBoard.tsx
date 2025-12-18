import { Board, BoardPlayer, Direction, Colour, BoardElement } from "@/types/api"
import ConveyorTile from "./BoardConveyor"
import BoardWall from "./BoardWall"
import BoardGear from "./BoardGear"
import BoardPlayerVisual from "./BoardPlayerVisual"
import CheckpointTile from "./BoardCheckpoint"
import RebootTokenTile from "./BoardRebootToken"
import PriorityAntennaTile from "./BoardAntenna"

/*
  Authors:
  Oscar Cronvall, s252241
  Satrio muhammad, s242591
  Nathan Ferreira, s243231
*/

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
  activePlayer: BoardPlayer | null
}

export default function GameBoard({ board, players, activePlayer }: GameBoardProps) {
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

      case "gear":
        return <BoardGear />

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
    <div
      style={{
        marginBottom: "var(--space-6)",
        width: "100%",
        minWidth: 0, // Allow grid to shrink below content size
      }}
    >
      <div
        style={{
          padding: "var(--space-2)",
          background: "var(--color-bg-card)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-card)",
          border: "1px solid var(--color-border)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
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
                aspectRatio: "1 / 1",
                backgroundColor: "var(--color-bg-secondary)",
                border: "1px solid var(--color-border)",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "var(--shadow-sm)",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
              }}
            >
              {space.elements?.map((el, j) => (
                <div
                  key={j}
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {renderElement(el)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

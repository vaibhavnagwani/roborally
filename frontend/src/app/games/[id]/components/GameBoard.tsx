"use client"

import { Board, BoardPlayer, BoardElementDto, Direction, Colour } from "@/types/api"

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
}

export default function GameBoard({ board, players }: GameBoardProps) {
  const rows = board?.height ?? 10
  const cols = board?.width ?? 10
  const spaces = board?.spaces ?? []


  const playerColors: Record<Colour, string> = {
    BLUE: "var(--color-accent-blue)",
    GREEN: "var(--color-accent-green)",
    YELLOW: "var(--color-accent-yellow)",
    RED: "var(--color-accent-red)",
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

  const renderElement = (element: BoardElementDto) => {
    switch (element.type) {
      case "player": {
        const player = players.find(p => p.id === element.id || p.user?.id === element.userId)
        const color =
          playerColors[(player?.color as Colour) ?? "BLUE"] ?? "var(--color-accent-blue)"
        const heading = (player?.heading as Direction) ?? "EAST"

        return (
          <svg width="32" height="32" style={{ transform: getRotation(heading), zIndex: 10 }}>
            <polygon points="16,4 28,28 4,28" fill={color} stroke="white" strokeWidth="3" />
          </svg>
        )
      }

      case "conveyor": {
        const arrows: Record<Direction, string> = {
          NORTH: "↑",
          SOUTH: "↓",
          EAST: "→",
          WEST: "←",
        }
        return (
          <div style={{ fontSize: "20px", color: "dodgerblue" }}>
            {arrows[element.direction ?? "NORTH"]}
          </div>
        )
      }

      case "wall": {
        const side = element.wallPositions ?? "NORTH"
        const wallStyles: Record<Direction, React.CSSProperties> = {
          NORTH: { top: 0, left: 0, right: 0, height: 5 },
          SOUTH: { bottom: 0, left: 0, right: 0, height: 5 },
          EAST: { top: 0, right: 0, bottom: 0, width: 5 },
          WEST: { top: 0, left: 0, bottom: 0, width: 5 },
        }
        return (
          <div style={{ position: "absolute", background: "black", ...wallStyles[side] }} />
        )
      }

      case "energy_cube":
        return <div style={{ fontSize: "22px" }}>💎</div>

      case "gear":
        return <div style={{ fontSize: "22px", color: "#999" }}>⚙️</div>

      case "laser":
        return <div style={{ width: 6, height: 6, borderRadius: "50%", background: "red" }} />

      default:
        return null
    }
  }
  const toDto = (el: import("@/types/api").BoardElement): BoardElementDto => ({
    ...el,
    type: (el.type as any) ?? "player", // default fallback
    direction: el.direction as any,
    wallPositions: el.wallPositions as any,
    colour: el.colour as any,
  })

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
              {space.elements?.map((el, j) => (
              <div key={j}>{renderElement(toDto(el))}</div>
            ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

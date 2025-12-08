import { Direction } from "@/types/api"

type BoardWallProps = {
  wallPositions: Direction
}

export default function BoardWall({ wallPositions }: BoardWallProps) {
  const wallStyles: Record<Direction, React.CSSProperties> = {
    NORTH: { top: 0, left: 0, right: 0, height: "calc(var(--board-tile-size) * 0.08)" },
    SOUTH: { bottom: 0, left: 0, right: 0, height: "calc(var(--board-tile-size) * 0.08)" },
    EAST: { top: 0, right: 0, bottom: 0, width: "calc(var(--board-tile-size) * 0.08)" },
    WEST: { top: 0, left: 0, bottom: 0, width: "calc(var(--board-tile-size) * 0.08)" },
  }

  return (
    <div
      style={{
        zIndex: 3,
        position: "absolute",
        background: "linear-gradient(145deg, #ffd700, #b8860b)",
        border: "1px solid #daa520",
        ...wallStyles[wallPositions],
      }}
    />
  )
}
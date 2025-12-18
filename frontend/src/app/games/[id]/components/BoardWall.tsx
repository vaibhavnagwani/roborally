import { Direction } from "@/types/api"

/*
  Author: Satrio Muhammad, s242591 
*/
type BoardWallProps = {
  wallPositions: Direction
}

export default function BoardWall({ wallPositions }: BoardWallProps) {
  const wallStyles: Record<Direction, React.CSSProperties> = {
    NORTH: { top: 0, left: 0, right: 0, height: "8%" },
    SOUTH: { bottom: 0, left: 0, right: 0, height: "8%" },
    EAST: { top: 0, right: 0, bottom: 0, width: "8%" },
    WEST: { top: 0, left: 0, bottom: 0, width: "8%" },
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
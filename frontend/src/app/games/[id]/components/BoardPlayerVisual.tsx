
import { Direction, Colour } from "@/types/api"

/*
  Authors:
  Satrio Muhammad, s242591
  Nathan Ferreira, s243231
*/

type BoardPlayerProps = {
  color: Colour
  heading: Direction
}

const playerColors: Record<Colour, string> = {
  BLUE: "var(--color-accent-blue)",
  GREEN: "var(--color-accent-green)",
  YELLOW: "var(--color-accent-yellow)",
  RED: "var(--color-accent-red)",
  PINK: "var(--color-accent-pink)",
  PURPLE: "var(--color-accent-purple)",
}

const getRotation = (heading: Direction): string => {
  const map: Record<Direction, string> = {
    SOUTH: "rotate(180deg)",
    EAST: "rotate(90deg)",
    NORTH: "rotate(0deg)",
    WEST: "rotate(-90deg)",
  }
  return map[heading] || "rotate(90deg)"
}

export default function BoardPlayer({ color, heading }: BoardPlayerProps) {
  const fillColor = playerColors[color] || "var(--color-accent-blue)"

  return (
    <svg
      viewBox="0 0 32 32"
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        width: "80%",
        height: "80%",
        transform: `translate(-50%, -50%) ${getRotation(heading)}`,
        zIndex: 100,
        pointerEvents: "none",
        filter: "drop-shadow(0 0 8px rgba(255,255,255,0.7)) drop-shadow(0 0 16px currentColor)",
        color: fillColor,
      }}
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feFlood floodColor="currentColor" floodOpacity="0.8" />
          <feComposite in2="blur" operator="in" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <polygon
        points="16,3 29,29 3,29"
        fill={fillColor}
        stroke="white"
        strokeWidth="2.5"
        filter="url(#glow)"
      />
    </svg>
  )
}
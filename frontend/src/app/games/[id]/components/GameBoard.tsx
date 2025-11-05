"use client"

import { Board, BoardPlayer, CheckpointData } from "@/types/api"
import { BeltDirection, beltTilesRiskyCrossing} from "./GameBoardBelt"
import { laserRiskyCrossing, LaserDiretion} from "./GameBoardLaser"
import { wallRiskyCrossing } from "./GameBoardWall"
import { boardSeparation, boardEntry} from "./GameBoardSeparation"

interface GameBoardProps {
  board: Board
  players: BoardPlayer[]
}

export default function GameBoard({ board, players }: GameBoardProps) {
  const rows = board?.height ?? 10
  const cols = board?.width ?? 13
  const checkpoints = board?.checkpoints ?? []

  // Unique colors for each player from styleguide
  const playerColors = {
    'BLUE': "var(--color-accent-blue)",
    'GREEN': "var(--color-accent-green)",
    'YELLOW': "var(--color-accent-yellow)",
    'RED': "var(--color-accent-red)",
  }

  // Belt Couleur
  const beltColors = {
    WHITE: "var(--color-belt-white)",    
    WHITE_LIGHT: "var(--color-belt-white-light)",
    WHITE_ARROW: "var(--color-belt-white-arrow)",
    CONTROL : "var(--color-belt-control)"
  }

  // Laser Couleur
  const laserColors = {
    WHITE: "var(--color-belt-white)",    
    LASER_DEVICE: "var(--color-laser-device)",
    LASER_FIRE: "var(--color-laser-fire)"
  }

  function getTextColor(bg: string) {
    // Use white for dark backgrounds, black for light backgrounds
    if (bg.includes("blue") || bg.includes("green") || bg.includes("purple")) return "white"
    if (bg.includes("yellow") || bg.includes("orange")) return "black"
    return "white"
  }

  const getRotation = (orientation: number) => {
    const rotationMap = ["rotate(180deg)", "rotate(90deg)", "rotate(0deg)", "rotate(-90deg)"]
    return rotationMap[orientation] || "rotate(0deg)"
  }

  // Helper function to get checkpoint at a position
  const getCheckpointAt = (x: number, y: number): CheckpointData | undefined => {
    return checkpoints.find(cp => cp.x === x && cp.y === y)
  }

  // Helper function to determine if a checkpoint is visited by a player
  const isCheckpointVisited = (checkpoint: CheckpointData, player: BoardPlayer): boolean => {
    // For now, assume all checkpoints are unvisited until backend implements tracking
    // When backend adds nextCheckpoint field, compare: player.nextCheckpoint > checkpoint.number
    return false
  }

  // Helper function to get checkpoint background color
  const getCheckpointColor = (checkpoint: CheckpointData, playerHere?: BoardPlayer): string => {
    if (!playerHere) {
      return "var(--color-accent-yellow)" // Gold for unvisited
    }

    const isVisited = isCheckpointVisited(checkpoint, playerHere)
    return isVisited ? "var(--color-accent-green)" : "var(--color-accent-yellow)"
  }

  return (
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
              p => p.pion?.position[0] === x && p.pion?.position[1] === y
            )

            const checkpointHere = getCheckpointAt(x, y)

            // BELT
            const belt = x >= 3
            ? beltTilesRiskyCrossing.find(b => b.x === x - 3 && b.y === y)
            : undefined;

            // LASER
            const laser = laserRiskyCrossing.find(l => l.x === x && l.y === y)

            // SEPARATION
            const separation = boardSeparation.find(w => w.x === x && w.y === y)

            // WALL
            const wall = wallRiskyCrossing.find(w => w.x === x && w.y === y)

            //  ENTRY
            const entry = boardEntry.find(e => e.x === x && e.y === y )




            // Determine background color - checkpoint takes precedence over player
            let backgroundColor = "var(--color-bg-secondary)"
            if (checkpointHere) {
              backgroundColor = getCheckpointColor(checkpointHere, playerHere)
            } else if (playerHere) {
              backgroundColor = playerColors[(playerHere.color ?? "BLUE") as keyof typeof playerColors] ?? "var(--color-accent-blue)"
            }

            const robotColor = playerHere
              ? (playerColors[(playerHere.color ?? "BLUE") as keyof typeof playerColors] ?? "var(--color-accent-blue)")
              : "var(--color-bg-secondary)"
            const robotBorder = playerHere ? `2px solid ${robotColor}` : "1px solid var(--color-border)"

            return (
              <div
                key={index}
                className="card"
                style={{
                  width: 65,
                  height: 65,
                  padding: "var(--space-1)",
                  backgroundColor: backgroundColor,
                  border: robotBorder,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all var(--transition-base)",
                  boxShadow: playerHere ? "var(--shadow-glow)" : "var(--shadow-sm)",
                  position: "relative",
                }}
              >
                {/* Checkpoint rendering */}
                {checkpointHere && (
                  <div style={{
                    position: "absolute",
                    top: "2px",
                    left: "2px",
                    right: "2px",
                    bottom: "2px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "32px",
                    fontWeight: "bold",
                    color: "var(--color-text-primary)",
                    textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                  }}>
                    <div style={{ fontSize: "20px", marginBottom: "1px" }}>🚩</div>
                    <div style={{ fontSize: "16px" }}>{checkpointHere.number}</div>
                  </div>
                )}

                {/* Player robot rendering */}
                {playerHere && playerHere.pion && (
                  <svg width="32" height="32" style={{ transform: getRotation(playerHere.pion.orientation), zIndex: 10 }}>
                    <polygon points="16,4 28,28 4,28" fill={robotColor} stroke={getTextColor(robotColor)} strokeWidth="4" />
                  </svg>
                )}

                {/* Belt rendering */}
                {/* white, white-light, white-arrow */}
                {belt && (
                  <>
                    {/* Belt Square */}
                    <div
                      style={{
                        position: 'absolute',
                        width: 50,
                        height: 30,
                        backgroundColor: beltColors.WHITE_LIGHT,
                        borderRadius: '9%',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 3,
                      }}
                    />

                    {/* Belt Arrow (conditional) */}
                    <div
                      style={{
                        position: 'absolute',
                        width: 0,
                        height: 0,
                        zIndex: 4,
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -60%)',
                        ...(belt.direction === 'NORTH' && {
                          borderLeft: '12px solid transparent',
                          borderRight: '12px solid transparent',
                          borderBottom: `18px solid ${beltColors.WHITE_ARROW}`,
                        }),
                        ...(belt.direction === 'SOUTH' && {
                          borderLeft: '12px solid transparent',
                          borderRight: '12px solid transparent',
                          borderTop: `18px solid ${beltColors.WHITE_ARROW}`,
                        }),
                        ...(belt.direction === 'EAST' && {
                          borderTop: '12px solid transparent',
                          borderBottom: '12px solid transparent',
                          borderLeft: `18px solid ${beltColors.WHITE_ARROW}`,
                        }),
                        ...(belt.direction === 'WEST' && {
                          borderTop: '12px solid transparent',
                          borderBottom: '12px solid transparent',
                          borderRight: `18px solid ${beltColors.WHITE_ARROW}`,
                        }),
                      }}
                    />
                  </>
                )}

                {/* LASER */}
                {laser && (
                  <>
                    {/* LASER DEVICE (small circle) */}
                    <div
                      style={{
                        position: 'absolute',
                        width: 16,
                        height: 16,
                        backgroundColor: laserColors.LASER_DEVICE,  // ← YOUR COLOR
                        borderRadius: '50%',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        zIndex: 5,
                        boxShadow: '0 0 8px var(--color-laser-fire)',
                      }}
                    />

                    {/* LASER BEAM – EAST ONLY */}
                    {laser.direction === 'EAST' && (
                      <div
                        style={{
                          position: 'absolute',
                          height: 4,
                          backgroundColor: laserColors.LASER_FIRE,  // ← YOUR COLOR
                          top: '50%',
                          left: '50%',
                          right: 0,
                          transform: 'translateY(-50%)',
                          zIndex: 4,
                          boxShadow: '0 0 6px var(--color-laser-fire)',
                          opacity: 0.8,
                        }}
                      />
                    )}
                  </>
                )}

                {/* END LASER */}
                {/* SEPARATION */}
                {separation && separation.direction === 'EAST' && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        bottom: 0,
                        width: 4,
                        backgroundColor: 'white',
                        zIndex: 6,
                      }}
                    />
                  )}
                {/* END SEPARATION */}

                {/* ENTRY POINT */}
                {entry && (
                  <svg
                    width="50"
                    height="50"
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '30%',
                      transform: 'translate(-50%, -50%)',
                      zIndex: 7,
                    }}
                  >
                    <path
                      // d="M 5 20 L 28 20 L 28 12 L 35 20 L 28 28 L 28 20 L 5 20 Z"
                      d = "M 10 20 L 35 20 L 35 15 L 55 25 L 35 35 L 35 30 L 10 30 Z"
                      fill="#10b981"  
                      stroke="#000"
                      strokeWidth="2"
                    />
                  </svg>
                )}
                {/* END ENTRY POINT */}

                {/* WALL */}
                {wall && (
                  <div
                    style={{
                      position: 'absolute',
                      backgroundColor: '#FFD700',
                      zIndex: 7,
                      ...(wall.direction === 'NORTH' && {
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 8,
                        borderBottom: '2px solid #B8860B',
                      }),
                      ...(wall.direction === 'SOUTH' && {
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: 8,
                        borderTop: '2px solid #B8860B',
                      }),
                      ...(wall.direction === 'EAST' && {
                        top: 0,
                        bottom: 0,
                        right: 0,
                        width: 8,
                        borderLeft: '2px solid #B8860B',
                      }),
                    }}
                  />
                )}

                {/* END WALL */}

              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

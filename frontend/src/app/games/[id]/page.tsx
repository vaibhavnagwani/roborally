"use client"

import { useState, useEffect } from "react"
import Figure from "../pion"
import { defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard } from "@/services/cardService"
import { GameExecutionService } from "./services/gameExecutionService"
import { GameBoard, RobotControls, PlayerHand, RegisterArea, ExecuteButton, EndGameButton, GameEndedModal } from "./components"
import { getSession } from "@/app/services/auth"
import type { UserSession } from "@/types/api"
import { useRouter, useParams } from "next/navigation"
import { boardService } from "@/services/boardService"
import { Board, BoardPlayer } from "@/types/api"
import { wsClient } from "@/app/services/websocket/wsClient"
import { gameService } from "@/services/gameService"
import { roundService } from "@/services/roundService"

export default function Gamify() {
  const params = useParams()
  const routeGameId = (params?.id as string) ?? defaultGameVariable.gameId
  const [loading, setLoading] = useState(true)
  const [displayCards, setDisplayCards] = useState(true)
  const [board, setBoard] = useState<Board | null>(null)
  const [players, setPlayers] = useState<BoardPlayer[]>([])
  const [activePlayer, setActivePlayer] = useState<BoardPlayer | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [registerSlots, setRegisterSlots] = useState<(HandCard | null)[]>([null, null, null, null, null])
  const [isProgrammingLocked, setProgrammingLocked] = useState(false)
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)
  const [gameEnded, setGameEnded] = useState(false)
  const router = useRouter()
  
  function hasStatusPayload(p: unknown): p is { status: string } {
    return typeof p === "object" && p !== null && typeof (p as Record<string, unknown>).status === "string"
  }

  useEffect(() => {
    wsClient.connect()
    return () => {
      wsClient.disconnect()
    }
  }, [])

  const orientations = {
    SOUTH: 0,
    EAST: 1,
    NORTH: 2,
    WEST: 3,
  }

  useEffect(() => {
    const unsubscribeCallbacks: (() => void)[] = []
  
    const unsubscribeGame = wsClient.subscribeToGame(routeGameId, (event) => {
      console.log(`Game Event for ${routeGameId}:`, event)
  
      if (event.type === "GAME_STATUS_CHANGED" && hasStatusPayload(event.payload)) {
        const payload = event.payload as { status: string }
        console.log("Game Status Changed:", {
          gameId: event.gameId,
          status: payload.status,
        })
  
        if (payload.status) {
          setBoard((prev) => (prev ? { ...prev, status: payload.status } : prev))
        }
  
        if (payload.status === "FINISHED" && user) {
          setGameEnded(true)
        }
      }
  
      if (event.type === "GAME_ENDED" && user) {
        if (board && user.user.id !== board.ownerId) {
          setGameEnded(true)
        }
      }
  
      if (
        event.type === "PLAYER_JOINED" ||
        event.type === "GAME_STATUS_CHANGED" ||
        event.type === "ROUND_PHASE_CHANGED"
      ) {
        console.log("Re-fetching board after WS event:", event.type)
        boardService
          .getBoard({ gameId: routeGameId })
          .then((data) => {
            setBoard(data)
            console.log("Board updated from backend after", event.type)
  
            const gamePlayers: BoardPlayer[] = data.players ?? []
            const spaces = data.spaces || []
            const updatedPlayers: BoardPlayer[] = []
  
            for (const s of spaces) {
              const els = Array.isArray(s.elements) ? s.elements : []
              const playerElement = els.find((e) => e.type === "player")
              if (playerElement) {
                const gp = gamePlayers.find((gp) => gp.user?.id === playerElement.userId)
                if (gp) {
                  const startPos: [number, number] = [s.x, s.y]
                  const headingKey = (gp.heading ?? "SOUTH") as keyof typeof orientations
                  const fig = new Figure(orientations[headingKey], startPos, [
                    data.width ?? 20,
                    data.height ?? 8,
                  ])
                  updatedPlayers.push({ ...gp, id: playerElement.id, heading: headingKey, pion: fig })
                }
              }
            }
  
            setPlayers(updatedPlayers)
          })
          .catch((err) => console.error("Failed to refresh board", err))
      }
    })
    unsubscribeCallbacks.push(unsubscribeGame)
  
    const unsubscribeRound = wsClient.subscribeToRound(routeGameId, async (event) => {
      console.log(`Round Event for game ${routeGameId}:`, event)
  
      if (event.type === "ROUND_PHASE_CHANGED") {
        if (event.phase === "ACTIVATION") {
          try {
            await new Promise((resolve) => setTimeout(resolve, 3000))
            const data = await boardService.getBoard({ gameId: routeGameId })
            setBoard(data)
  
            const gamePlayers: BoardPlayer[] = data.players ?? []
            const playersFromBoard: BoardPlayer[] = gamePlayers.map((gp, idx) => {
              const pos = (data.positions ?? [])
                .filter((p) => p.boardElementId === gp.id)
                .sort((a, b) => {
                  if (b.roundNo !== a.roundNo) return b.roundNo - a.roundNo
                  return b.step - a.step
                })[0]
              
              // TRYING TO FIND THE LATEST PLAYER POSITION, BUT CAN NOT!
              const startPos: [number, number] = pos ? [pos.space.x, pos.space.y] : [idx, idx]
              const headingKey = (gp.heading ?? "SOUTH") as keyof typeof orientations
              const fig = new Figure(orientations[headingKey], startPos, [
                data.width ?? 20,
                data.height ?? 8,
              ])
              return { ...gp, pion: fig }
            })
  
            setPlayers(playersFromBoard)
          } catch (err) {
            console.error("Failed to fetch board on ACTIVATION phase", err)
          }
        } else if (event.phase === "PROGRAMMING") {
          setDisplayCards(true)
        }
      }
    })
    unsubscribeCallbacks.push(unsubscribeRound)
  
    return () => {
      unsubscribeCallbacks.forEach((unsubscribe) => unsubscribe())
    }
  }, [routeGameId, user])

  // useEffect(() => {
  //   const unsubscribeCallbacks: (() => void)[] = []
  //   const unsubscribeGame = wsClient.subscribeToGame(routeGameId, (event) => {
  //     console.log(`📡 Game Event for ${routeGameId}:`, event)

  //     if (event.type === "GAME_STATUS_CHANGED" && hasStatusPayload(event.payload)) {
  //       const payload = event.payload as { status: string }
  //       console.log("🎮 Game Status Changed:", {
  //         gameId: event.gameId,
  //         status: payload.status,
  //       })
  //       if (payload.status) {
  //         setBoard((prev) => (prev ? { ...prev, status: payload.status } : prev))
  //       }

  //       if (payload.status === "FINISHED" && user) {
  //         setGameEnded(true)
  //       }
  //     }

  //     if (event.type === "GAME_ENDED" && user) {
  //       if (board && user.user.id !== board.ownerId) {
  //         setGameEnded(true)
  //       }
  //     }
  //   })
  //   unsubscribeCallbacks.push(unsubscribeGame)

  //   const unsubscribeRound = wsClient.subscribeToRound(routeGameId, async (event) => {
  //     console.log(`Round Event for game ${routeGameId}:`, event)

  //     if (event.type === "ROUND_PHASE_CHANGED") {
  //       if (event.phase === "ACTIVATION") {
  //         try {
  //           await new Promise((resolve) => setTimeout(resolve, 3000))
  //           const data = await boardService.getBoard({ gameId: routeGameId })
  //           setBoard(data)

  //           const gamePlayers: BoardPlayer[] = data.players ?? []

  //           const playersFromBoard: BoardPlayer[] = gamePlayers.map((gp, idx) => {
  //             const pos = (data.positions ?? [])
  //               .filter((p) => p.boardElementId === gp.id)
  //               .sort((a, b) => {
  //                 if (b.roundNo !== a.roundNo) return b.roundNo - a.roundNo
  //                 return b.step - a.step
  //               })[0]
  //             const startPos: [number, number] = pos ? [pos.space.x, pos.space.y] : [idx, idx]
  //             const headingKey = (gp.heading ?? "SOUTH") as keyof typeof orientations
  //             const fig = new Figure(orientations[headingKey], startPos, [data.width ?? 20, data.height ?? 8])
  //             return { ...gp, pion: fig }
  //           })

  //           setPlayers(playersFromBoard)
  //         } catch (err) {
  //           console.error("Failed to fetch board on ACTIVATION phase", err)
  //         }
  //       } else if (event.phase === "PROGRAMMING") {
  //         setDisplayCards(true)
  //       }
  //     }
  //   })
  //   unsubscribeCallbacks.push(unsubscribeRound)

  //   return () => {
  //     unsubscribeCallbacks.forEach((unsubscribe) => unsubscribe())
  //   }
  // }, [routeGameId, user])

  useEffect(() => {
    setUser(getSession())
  }, [])

  useEffect(() => {
    if (user === undefined) return
    if (!user) {
      router.replace("/login")
      return
    }

    let active = true
    const load = async () => {
      try {
        console.log("Board gameId:", routeGameId)
        const data = await boardService.getBoard({ gameId: routeGameId })
        console.log("Board from backend:", data)
    
        if (active && data) {
          setBoard(data)
    
          if (data.status === "FINISHED" && user && user.user.id !== data.ownerId) {
            setGameEnded(true)
          }
    
          const gamePlayers: BoardPlayer[] = data.players ?? []
          const positions = data.positions ?? []
    
          const playersFromBoard: BoardPlayer[] = gamePlayers.map((gp, idx) => {
            const pos = positions
              .filter(p => p.boardElementId === gp.id)
              .sort((a, b) => {
                if (b.roundNo !== a.roundNo) return b.roundNo - a.roundNo
                return b.step - a.step
              })[0]
    
            const startPos: [number, number] = pos ? [pos.space.x, pos.space.y] : [idx, idx]
            const headingKey = (gp.heading ?? "SOUTH") as keyof typeof orientations
            const fig = new Figure(
              orientations[headingKey],
              startPos,
              [data.width ?? 20, data.height ?? 8]
            )
    
            return { ...gp, pion: fig }
          })
    
          setPlayers(playersFromBoard)

          const player = playersFromBoard.find((p) => p.user?.id === user.user.id)
          if (player) {
            setActivePlayer(player)

            try {
              const initialHand = await cardService.getPlayerHandAsync(player.id, 9, routeGameId)
              setPlayerHand(initialHand)
            } catch {
              const initialHand = cardService.getPlayerHand(player.id)
              setPlayerHand(initialHand)
            }
          }
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [routeGameId, router, user])

  const updatePlayer = (id: string, newPion: Figure) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, pion: newPion } : p)))
  }

  const handleMove = (id: string) => {
    const player = players.find((p) => p.id === id)
    if (!player || !player.pion) return
    player.pion.move_button()
    updatePlayer(player.id, Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion))
  }

  const handleOrientation = (id: string) => {
    const player = players.find((p) => p.id === id)
    if (!player || !player.pion) return
    player.pion.rotateRight()
    updatePlayer(player.id, Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion))
  }

  const handleExecute = async () => {
    const playersCopy = players.map((p) => ({
      ...p,
      pion: Object.assign(Object.create(Object.getPrototypeOf(p.pion)), p.pion),
    }))

    const getOccupied = (excludePlayerId?: string) => {
      const s = new Set<string>()
      for (const pl of playersCopy) {
        if (pl.id === excludePlayerId) continue
        s.add(`${pl.pion.position[0]},${pl.pion.position[1]}`)
      }
      return s
    }

    const playerHand = cardService.getPlayerHand(activePlayer!.id)
    let selectedCards = registerSlots.filter((slot) => slot !== null).map((card) => ({
      ...card,
      selected: true,
    })) as HandCard[]

    if (selectedCards.length < 5) {
      const usedCardIds = new Set(selectedCards.map((card) => card.id))
      const unselectedCards = playerHand.filter((card: HandCard) => !usedCardIds.has(card.id))
      const neededCards = 5 - selectedCards.length
      const shuffledUnselected = [...unselectedCards].sort(() => Math.random() - 0.5)
      const autoSelected = shuffledUnselected.slice(0, neededCards).map((card: HandCard, i: number) => ({
        ...card,
        selected: true,
        register: selectedCards.length + i + 1,
      }))
      selectedCards = [...selectedCards, ...autoSelected]
    }

    const programming = cardService.getProgrammingCards(selectedCards)

    try {
      console.log(`Submitting programming cards for Player ${activePlayer!.id} to backend`)
      await cardService.submitProgrammingCardsAsync(activePlayer!.id, selectedCards, routeGameId)
    } catch (err) {
      console.warn("Backend programming submit failed; continuing with local execution", err)
    }

    setDisplayCards(false)

    try {
      const newHand = await cardService.getPlayerHandAsync(activePlayer!.id, 9, routeGameId)
      cardService.updatePlayerHand(activePlayer!.id, newHand)
    } catch {
      const newHand = cardService.getPlayerHand(activePlayer!.id)
      cardService.updatePlayerHand(activePlayer!.id, newHand)
    }

    const refreshedHand = cardService.getPlayerHand(activePlayer!.id)
    setPlayerHand(refreshedHand)
    setRegisterSlots([null, null, null, null, null])
    setProgrammingLocked(false)
  }

  const handleCardDrop = (cardId: string, slotIndex: number) => {
    if (!activePlayer || isProgrammingLocked) return

    const card = playerHand.find((c) => c.id === cardId)
    if (!card) return

    const currentSlotIndex = registerSlots.findIndex((slot) => slot?.id === cardId)

    setRegisterSlots((prev) => {
      const newSlots = [...prev]
      if (currentSlotIndex !== -1) {
        newSlots[currentSlotIndex] = null
      }
      newSlots[slotIndex] = { ...card, register: slotIndex + 1 }
      return newSlots
    })
  }

  const handleCardRemove = (slotIndex: number) => {
    if (!activePlayer || isProgrammingLocked) return

    setRegisterSlots((prev) => {
      const newSlots = [...prev]
      newSlots[slotIndex] = null
      return newSlots
    })
  }

  const handleCardReorder = (fromSlot: number, toSlot: number) => {
    if (!activePlayer || isProgrammingLocked) return

    setRegisterSlots((prev) => {
      const newSlots = [...prev]
      const temp = newSlots[fromSlot]
      newSlots[fromSlot] = newSlots[toSlot]
      newSlots[toSlot] = temp

      newSlots.forEach((slot, index) => {
        if (slot) {
          slot.register = index + 1
        }
      })

      return newSlots
    })
  }

  async function startGame(gameId: string) {
    try {
      const res = await gameService.start({ userId: user!.user.id, gameId })
      if (res.status !== 200) {
        alert(`Failed to start game`)
        return
      }
    } catch (e) {
      console.error("Start failed", e)
      alert("Failed to start game")
    }
  }

  async function startNextRound(gameId: string) {
    try {
      const res = await roundService.startRound(gameId)
      if (res.status !== 200) {
        alert(`Failed to start next round`)
        return
      }
    } catch (e) {
      console.error("Start failed", e)
      alert("Failed to start game")
    }
  }

  const handleEndGame = async () => {
    if (!user || !board) return

    try {
      const res = await gameService.end({
        gameId: routeGameId,
        userId: user.user.id,
      })
      if (res.status === 200) {
        router.push("/games")
      } else {
        alert("Failed to end game")
      }
    } catch (e) {
      console.error("End game failed", e)
      alert("Failed to end game")
    }
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "2rem",
        }}
      >
        Loading...
      </div>
    )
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
      <div style={{ margin: "1rem 0" }}>
        <div
          style={{
            display: "grid",
            gap: "0.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          }}
        >
          {players?.map((p,i) => {
            const name = p.name
            const color = p.color
            const isActive = activePlayer?.id === p.id
            const playerColors = {
              BLUE: "var(--color-accent-blue)",
              GREEN: "var(--color-accent-green)",
              YELLOW: "var(--color-accent-yellow)",
              RED: "var(--color-accent-red)",
            }

            return (
              <div
                key={`player-${p.id || i}`} 
                title={name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.5rem 0.75rem",
                  borderRadius: 8,
                  cursor: "default",
                  textAlign: "left",
                  minHeight: 56,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background:
                      playerColors[(color ?? "BLUE") as keyof typeof playerColors] ??
                      "var(--color-accent-blue)",
                  }}
                />
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div
                    style={{
                      fontSize: "1rem",
                      fontWeight: isActive ? 700 : 600,
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                    }}
                  >
                    {name}
                    {isActive ? ` (You)` : null}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <GameBoard board={board!} players={players} />

      {user && board && user.user.id === board.ownerId && board.status === "LOBBY" && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button className="btn btn-primary" onClick={() => startGame(routeGameId)}>
            Start Game
          </button>
        </div>
      )}

      {user && board && user.user.id === board.ownerId && board.status === "IN_PROGRESS" && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button className="btn btn-primary" onClick={() => startNextRound(routeGameId)}>
            Start Next round
          </button>
        </div>
      )}

      {user && board && user.user.id === board.ownerId && (
        <EndGameButton isHost={true} gameId={routeGameId} onEndGame={handleEndGame} />
      )}

      {board && board.status === "LOBBY" && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            background: "rgba(0,0,0,0.04)",
            textAlign: "center",
            fontSize: "2rem",
          }}
        >
          Waiting for the game to start...
        </div>
      )}
      {board && board.status === "IN_PROGRESS" && !displayCards && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "6px",
            background: "rgba(0,0,0,0.04)",
            textAlign: "center",
            fontSize: "2rem",
          }}
        >
          Waiting for the next round to start...
        </div>
      )}

      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <RegisterArea
          activePlayer={activePlayer}
          registerSlots={registerSlots}
          onCardDrop={handleCardDrop}
          onCardRemove={handleCardRemove}
          onCardReorder={handleCardReorder}
        />
      )}

      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <PlayerHand activePlayer={activePlayer} playerHand={playerHand} registerSlots={registerSlots} />
      )}

      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <ExecuteButton registerSlots={registerSlots} onExecute={handleExecute} />
      )}

      <GameEndedModal isVisible={gameEnded} />
    </div>
  )
}

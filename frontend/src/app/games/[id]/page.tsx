"use client"

import { useState, useEffect, useRef} from "react"
import Figure from "../pion"
import { defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard } from "@/services/cardService"
import { GameExecutionService } from "./services/gameExecutionService"
import { GameBoard, RobotControls, PlayerHand, RegisterArea, ExecuteButton, EndGameButton, GameEndedModal } from "./components"
import { getSession } from "@/app/services/auth"
import type { Colour, UserSession } from "@/types/api"
import { useRouter, useParams } from "next/navigation"
import { boardService } from "@/services/boardService"
import { Board, BoardPlayer } from "@/types/api"
import { wsClient } from "@/app/services/websocket/wsClient"
import { gameService } from "@/services/gameService"
import { roundService } from "@/services/roundService"
import { initPlayerPiles, drawHand, discardHand, resetDeck } from "@/services/cardSelector"

export default function Gamify() {
  const params = useParams()
  const routeGameId = (params?.id as string) ?? defaultGameVariable.gameId
  const [loading, setLoading] = useState(true)
  const [displayCards, setDisplayCards] = useState(false)
  const [board, setBoard] = useState<Board | null>(null)
  const [players, setPlayers] = useState<BoardPlayer[]>([])
  const [activePlayer, setActivePlayer] = useState<BoardPlayer | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [registerSlots, setRegisterSlots] = useState<(HandCard | null)[]>([null, null, null, null, null])
  const [isProgrammingLocked, setProgrammingLocked] = useState(false)
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)
  const [gameEnded, setGameEnded] = useState(false)
  const router = useRouter()
  const activePlayerRef = useRef<BoardPlayer | null>(null);
 
  useEffect(() => {
    activePlayerRef.current = activePlayer;
  }, [activePlayer]);

  // Narrower helper for WebSocket payloads used on this page
  function hasStatusPayload(p: unknown): p is { status: string } {
    return typeof p === "object" && p !== null && typeof (p as Record<string, unknown>).status === "string"
  }

  useEffect(() => {
    activePlayerRef.current = activePlayer;
  }, [activePlayer]);

  // WebSocket connexion (once)
  useEffect(() => {
    wsClient.connect()
    return () => {
      wsClient.disconnect()
    }
  }, [])

  useEffect(() => {
    if (user === undefined) return

    const unsubscribeCallbacks: (() => void)[] = []

    const unsubscribeGame = wsClient.subscribeToGame(routeGameId, (event) => {
      console.log(`📡 Game Event for ${routeGameId}:`, event)

      if (event.type === "GAME_STATUS_CHANGED" && hasStatusPayload(event.payload)) {
        const payload = event.payload as { status: string }
        console.log("🎮 Game Status Changed:", {
          gameId: event.gameId,
          status: payload.status,
        })

        if (payload.status) {
          setBoard((prev) => (prev ? { ...prev, status: payload.status } : prev))
        }

        // Check if game was ended and current user is not the host
        if (payload.status === "FINISHED" && user) {
          setGameEnded(true)
        }
      }

      // Handle explicit game ended event
      if (event.type === "GAME_ENDED" && user) {
        if (board && user.user.id !== board.ownerId) {
          setGameEnded(true)
        }
      }
    })
    unsubscribeCallbacks.push(unsubscribeGame)

    const unsubscribeRound = wsClient.subscribeToRound(routeGameId, async (event) => {
      console.log(`📡 Round Event for game ${routeGameId}:`, event)

      if (event.type === "ROUND_PHASE_CHANGED") {
        if (event.phase === "ACTIVATION") {
          try {
            // wait 3 seconds before proceeding (so animations/updates can settle)
            await new Promise((resolve) => setTimeout(resolve, 3000))
            const data = await boardService.getBoard({ gameId: routeGameId })
            setBoard(data)

            const gamePlayers: BoardPlayer[] = data.players ?? []

            const playersFromBoard: BoardPlayer[] = []
            const spaces = data.spaces || []
            for (const s of spaces) {
              const els = Array.isArray(s.elements) ? s.elements : []
              const player = els.find(e => e.type === 'player')
              if (player) {
                const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
                if (gp) {
                  const direction = player.heading ?? 'SOUTH'
                  playersFromBoard.push({ ...gp, id: player.id, heading: direction })
                }
              }
            }

            setPlayers(playersFromBoard)
          } catch (err) {
            console.error("Failed to fetch board on ACTIVATION phase", err)
          }
        } else if (event.phase === "PROGRAMMING") {
          setDisplayCards(true);

          const activeplayer = activePlayerRef.current;

          if (activeplayer){
            console.log("DRAWING NEW HAND FOR:", activeplayer.id)
            const newHand = drawHand(activeplayer.id);
            setPlayerHand(newHand);
          } else {
            console.log("NO active player")
          }
        }
      }
    })
    unsubscribeCallbacks.push(unsubscribeRound)

    return () => {
      unsubscribeCallbacks.forEach((unsubscribe) => unsubscribe())
    }
  }, [routeGameId, user])

  useEffect(() => {
    setUser(getSession())
  }, [])

  // Initialize player hands when component mounts
  useEffect(() => {
    if (user === undefined) return // still determining
    if (!user) { router.replace('/login'); return }

    let active = true
    const load = async () => {
      try {
        const data = await boardService.getBoard({ gameId: routeGameId })

        if (!active || !data) return

        setBoard(data)

        // Check if game is finished and user is not the host
        if (data.status === "FINISHED" && user && user.user.id !== data.ownerId) {
          setGameEnded(true)
        }

        const gamePlayers: BoardPlayer[] = data.players ?? []

        const playersFromBoard: BoardPlayer[] = []
        const spaces = data.spaces || []
        for (const s of spaces) {
          const els = Array.isArray(s.elements) ? s.elements : []
          const player = els.find(e => e.type === 'player')
          if (player) {
            const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
            if (gp) {
              const direction = player.heading ?? 'SOUTH'
              playersFromBoard.push({ ...gp, id: player.id, heading: direction })
            }
          }
        }


        setPlayers(playersFromBoard)

        const player = playersFromBoard.find((p) => p.user?.id === user.user.id)
        if (player) {
          setActivePlayer(player);

          initPlayerPiles(player.id);
          const initialHand  = drawHand(player.id)
          setPlayerHand(initialHand);
          setDisplayCards(true);


          // try {
          //   const initialHand = await cardService.getPlayerHandAsync(player.id, 9, routeGameId)
          //   setPlayerHand(initialHand)
          // } catch {
          //   const initialHand = cardService.getPlayerHand(player.id)
          //   setPlayerHand(initialHand)
          // }
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { 
      active = false ;
      const activeplayer = activePlayerRef.current;
      if (activeplayer){
        resetDeck(activeplayer.id);
      }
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

    const hand = [...playerHand];
  
    const selectedCards = registerSlots.filter(slot => slot !== null);
  

    let updatedHand = hand.map(card => {
      const sel = selectedCards.find(s => s.id === card.id);
      if (!sel) return { ...card, selected: false, register: null };
      return {
        ...card,
        selected: true,
        register: sel.register
      };
    });
  
    if (selectedCards.length < 5) {
      const usedIds = new Set(selectedCards.map(c => c.id));
      const unselected = updatedHand.filter(c => !usedIds.has(c.id));
      const needed = 5 - selectedCards.length;
  
      const shuffled = [...unselected].sort(() => Math.random() - 0.5);
      const autoSelected = shuffled.slice(0, needed).map((c, i) => ({
        ...c,
        register: selectedCards.length + i + 1
      }));

      updatedHand = updatedHand.map(card => {
        const fill = autoSelected.find(a => a.id === card.id);
        if (!fill) return card;
        return {
          ...card,
          selected: true,
          register: fill.register
        };
      });
    }

    try {
      await cardService.submitProgrammingCardsAsync(
        activePlayer!.id,
        updatedHand,
        routeGameId
      );
    } catch (err) {
      console.warn("Backend error", err);
    }
  
    setDisplayCards(false);
  
    discardHand(activePlayer!.id);
    const newHand = drawHand(activePlayer!.id);
    setPlayerHand(newHand);
  
    setRegisterSlots([null, null, null, null, null]);
    setProgrammingLocked(false);
  };
  

  const handleCardDrop = (cardId: string, slotIndex: number) => {
    if (!activePlayer || isProgrammingLocked) return

    const card = playerHand.find((c) => c.id === cardId)
    if (!card) return

    // Check if card is already in another slot
    const currentSlotIndex = registerSlots.findIndex((slot) => slot?.id === cardId)

    setRegisterSlots((prev) => {
      const newSlots = [...prev]
      // Remove from current slot if exists
      if (currentSlotIndex !== -1) {
        newSlots[currentSlotIndex] = null
      }

      // Add to new slot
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

      // Update register numbers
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
      {/* Players list */}
      <div style={{ margin: "1rem 0" }}>
        <div
          style={{
            display: "grid",
            gap: "0.5rem",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          }}
        >
          {players?.map((p, i) => {
            const name = p.name
            const color = p.color
            const isActive = activePlayer?.id === p.id
            const playerColors: Record<Colour, string> = {
              BLUE: "var(--color-accent-blue)",
              GREEN: "var(--color-accent-green)",
              YELLOW: "var(--color-accent-yellow)",
              RED: "var(--color-accent-red)",
              PINK: "var(--color-accent-pink)",
              PURPLE: "var(--color-accent-purple)",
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

      {/* Game Board */}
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

      {/* End Game Button - visible to host only */}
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

      {/* Register Area */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <RegisterArea
          activePlayer={activePlayer}
          registerSlots={registerSlots}
          onCardDrop={handleCardDrop}
          onCardRemove={handleCardRemove}
          onCardReorder={handleCardReorder}
        />
      )}

      {/* Player Hand */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <PlayerHand activePlayer={activePlayer} playerHand={playerHand} registerSlots={registerSlots} />
      )}

      {/* Execute Button */}
      {activePlayer && board && board.status === "IN_PROGRESS" && displayCards && (
        <ExecuteButton registerSlots={registerSlots} onExecute={handleExecute} />
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} />
    </div>
  )
}

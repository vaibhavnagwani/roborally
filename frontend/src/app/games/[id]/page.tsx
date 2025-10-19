"use client"

import { useState, useEffect } from "react"
import Figure from "../pion"
import { defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard } from "@/services/cardService"
import { GameExecutionService } from "./services/gameExecutionService"
import { GameBoard, RobotControls, PlayerHand, ExecuteButton, EndGameButton, GameEndedModal } from "./components"
import { getSession } from "@/app/services/auth"
import type { UserSession } from "@/types/api"
import { useRouter, useParams } from "next/navigation"
import { boardService } from "@/services/boardService"
import { Board, BoardPlayer } from "@/types/api"
import { wsClient } from "@/app/services/websocket/wsClient"
import { gameService } from "@/services/gameService"

export default function Gamify() {
  const params = useParams()
  const routeGameId = (params?.id as string) ?? defaultGameVariable.gameId
  const [loading, setLoading] = useState(true)
  const [board, setBoard] = useState<Board | null>(null)
  const [players, setPlayers] = useState<BoardPlayer[]>([])
  const [activePlayer, setActivePlayer] = useState<BoardPlayer | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [isProgrammingLocked, setProgrammingLocked] = useState(false)
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)
  const [gameEnded, setGameEnded] = useState(false)
  const router = useRouter()

  // Narrower helper for WebSocket payloads used on this page
  function hasStatusPayload(p: unknown): p is { status: string } {
    return typeof p === 'object' && p !== null && typeof (p as Record<string, unknown>).status === 'string'
  }

  // WebSocket connexion (once)
  useEffect(() => {
    wsClient.connect()

    return () => {
      wsClient.disconnect()
    }
  }, [])

  useEffect(() => {
    const unsubscribeCallbacks: (() => void)[] = []
    const unsubscribeGame = wsClient.subscribeToGame(routeGameId, (event) => {
      console.log(`📡 Game Event for ${routeGameId}:`, event)

      if (event.type === 'GAME_STATUS_CHANGED' && hasStatusPayload(event.payload)) {
        const payload = event.payload as { status: string }
        console.log('🎮 Game Status Changed:', {
          gameId: event.gameId,
          status: payload.status,
        })
        if (payload.status) {
          setBoard(prev => prev ? { ...prev, status: payload.status } : prev)
        }

        // Check if game was ended and current user is not the host
        if (event.payload.status === 'FINISHED' && user && board && user.user.id !== board.ownerId) {
          setGameEnded(true)
        }
      }

      // Handle explicit game ended event
      if (event.type === 'GAME_ENDED' && user && board && user.user.id !== board.ownerId) {
        setGameEnded(true)
      }
    })
    unsubscribeCallbacks.push(unsubscribeGame)

    return () => {
      unsubscribeCallbacks.forEach(unsubscribe => unsubscribe())
    }
  }, [routeGameId])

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
        if (active) {
          setBoard(data)

          const gamePlayers: BoardPlayer[] = data.players ?? []

          // map players from backend to local Player[] with Figure placed from positions
          const playersFromBoard: BoardPlayer[] = gamePlayers.map((gp, idx) => {
            const pos = (data.positions ?? []).find(p => p.boardElementId === gp.id)
            const startPos: [number, number] = pos ? [pos.space.x, pos.space.y] : [idx, idx]
            const fig = new Figure(0, startPos, [data.width ?? 20, data.height ?? 8])
            return { ...gp, pion: fig }
          })

          setPlayers(playersFromBoard)

          const player = playersFromBoard.find(p => p.user?.id === user.user.id)
          if (player) {
            setActivePlayer(player)

            try {
              // pass the routeGameId so backend canonical playermat endpoints can be used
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
    return () => { active = false }
  }, [routeGameId, router, user])

  const updatePlayer = (id: string, newPion: Figure) => {
    setPlayers(prev =>
      prev.map(p => (p.id === id ? { ...p, pion: newPion } : p))
    )
  }

  const handleMove = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player || !player.pion) return
    player.pion.move_button()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const handleOrientation = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player || !player.pion) return
    player.pion.rotateRight()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }


  // Execute programming: play ALL players' cards in sequence (Player 1 → Player 2 → Player 3)
  const handleExecute = async () => {
    const playersCopy = players.map(p => ({ ...p, pion: Object.assign(Object.create(Object.getPrototypeOf(p.pion)), p.pion) }))

    // helper to build occupied set excluding moving player's position
    const getOccupied = (excludePlayerId?: string) => {
      const s = new Set<string>()
      for (const pl of playersCopy) {
        if (pl.id === excludePlayerId) continue
        s.add(`${pl.pion.position[0]},${pl.pion.position[1]}`)
      }
      return s
    }

    const playerHand = cardService.getPlayerHand(activePlayer!.id)
    let selectedCards = playerHand.filter((card: HandCard) => card.selected)

    // Auto-fill remaining cards if less than 5 selected
    if (selectedCards.length < 5) {
      const unselectedCards = playerHand.filter((card: HandCard) => !card.selected)
      const neededCards = 5 - selectedCards.length

      // Randomly select from unselected cards
      const shuffledUnselected = [...unselectedCards].sort(() => Math.random() - 0.5)
      const autoSelected = shuffledUnselected.slice(0, neededCards).map((card: HandCard) => ({ ...card, selected: true }))

      // Combine manually selected + auto-selected cards
      selectedCards = [...selectedCards, ...autoSelected]

      // Update the player's hand with auto-selections
      const updatedHand = playerHand.map((card: HandCard) => {
        const isAutoSelected = autoSelected.some(autoCard => autoCard.id === card.id)
        return isAutoSelected ? { ...card, selected: true } : card
      })
      cardService.updatePlayerHand(activePlayer!.id, updatedHand)
    }

    const programming = cardService.getProgrammingCards(selectedCards)

    // Attempt to persist programming selection to backend if supported
    try {
      console.log(`Submitting programming cards for Player ${activePlayer!.id} to backend`)
      // Pass the game id so the canonical `/api/playermat` register-cards endpoint is used
      await cardService.submitProgrammingCardsAsync(activePlayer!.id, selectedCards, routeGameId)
    } catch (err) {
      console.warn('Backend programming submit failed; continuing with local execution', err)
    }

    console.log(`Executing ${programming.length} cards for Player ${activePlayer!.id}:`, programming)

    // Execute all 5 cards for this player
    for (let round = 0; round < programming.length; round++) {
      const card = programming[round]
      if (!card) continue

      const currentPlayer = playersCopy.find(p => p.id === activePlayer!.id)
      if (!currentPlayer) continue

      const occupiedBefore = getOccupied(activePlayer!.id)

      // Execute the card using the GameExecutionService
      GameExecutionService.executeCard(card, currentPlayer, occupiedBefore)

      // Handle AGAIN card logic
      if (card.type === 'AGAIN' && round > 0) {
        const prevCard = programming[round - 1]
        if (prevCard) {
          GameExecutionService.executeCard(prevCard, currentPlayer, occupiedBefore)
        }
      }
      updatePlayer(activePlayer!.id, currentPlayer.pion)
      // small delay so animation can be perceived
      await new Promise(r => setTimeout(r, 300))
    }

    try {
      // pass the routeGameId so backend canonical playermat endpoints can be used
      const newHand = await cardService.getPlayerHandAsync(activePlayer!.id, 9, routeGameId)
      cardService.updatePlayerHand(activePlayer!.id, newHand)
    } catch {
      const newHand = cardService.getPlayerHand(activePlayer!.id)
      cardService.updatePlayerHand(activePlayer!.id, newHand)
      // fallback to local generation below
    }

    const refreshedHand = cardService.getPlayerHand(activePlayer!.id)
    setPlayerHand(refreshedHand)

    setProgrammingLocked(false)
  }

  const handleCardSelect = (cardId: string) => {
    if (!activePlayer || isProgrammingLocked) return
    const selectedCount = playerHand.filter((card: HandCard) => card.selected).length
    const isSelected = playerHand.find((card: HandCard) => card.id === cardId)?.selected
    if (!isSelected && selectedCount < 5) {
      const updatedHand = cardService.selectCardForPlayer(activePlayer.id, cardId)
      setPlayerHand(updatedHand)
    } else if (isSelected) {
      const updatedHand = cardService.deselectCardForPlayer(activePlayer.id, cardId)
      setPlayerHand(updatedHand)
    }
  }

  // handleExecuteCards removed — we use ExecuteButton -> onExecute={handleExecute}

  async function startGame(gameId: string) {

    try {
      const res = await gameService.start({ userId: user!.user.id, gameId })
      if (res.status !== 200) {
        alert(`Failed to start game`)
        return
      }
      router.push(`/games/${gameId}`)
    } catch (e) {
      console.error('Start failed', e)
      alert('Failed to start game')
    }
  }

  const handleEndGame = () => {
    // TODO: Call backend endpoint when implemented
    // For now, just redirect the host to games list
    router.push('/games')
  }

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "2rem"
      }}>
        Loading...
      </div>
    )
  }

  return (
    <div className="container" style={{
      minHeight: "100vh",
      padding: "var(--space-6) var(--space-2)",
      maxWidth: "1400px",
    }}>
      {/* Game Board */}
      <GameBoard board={board!} players={players} />

      {user && board && user.user.id === board.ownerId && board.status === 'LOBBY' && players.length >= 2 && (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1rem 0" }}>
          <button
            className="btn btn-primary"
            onClick={() => { startGame(routeGameId) }}
          >
            Start Game
          </button>
        </div>
      )
      }

      {/* End Game Button - visible to host only */}
      {user && board && user.user.id === board.ownerId && (
        <EndGameButton
          isHost={true}
          gameId={routeGameId}
          onEndGame={handleEndGame}
        />
      )}

      {/* Player Selector */}
      {/* <PlayerSelector
        players={players}
        activePlayerId={activePlayerId}
        onPlayerSelect={setActivePlayerId}
      /> */}
      {board && board.status === 'LOBBY' && (
        <div style={{
          margin: '1rem 0',
          padding: '0.75rem 1rem',
          borderRadius: '6px',
          background: 'rgba(0,0,0,0.04)',
          textAlign: 'center',
          fontSize: '2rem'
        }}>
          Waiting for the game to start...
        </div>
      )}
      {/* Controls for active player */}
      {activePlayer && board && board.status === 'IN_PROGRESS' && (
        <RobotControls
          activePlayer={activePlayer}
          onMove={handleMove}
          onRotate={handleOrientation}
        />
      )}

      {/* Player Hand */}
      {
        activePlayer && board && board.status === 'IN_PROGRESS' && (
          <PlayerHand
            activePlayer={activePlayer}
            playerHand={playerHand}
            onCardSelect={handleCardSelect}
          />
        )
      }

      {/* Execute Button */}
      {activePlayer && board && board.status === 'IN_PROGRESS' && (
        <ExecuteButton
          playerHand={playerHand}
          onExecute={handleExecute}
        />
      )}

      {/* Game Ended Modal */}
      <GameEndedModal isVisible={gameEnded} />
    </div >
  )
}

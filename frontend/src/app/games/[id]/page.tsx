"use client"

import { useState, useEffect } from "react"
import Figure from "../pion"
import { defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard, type ProgrammingCard } from "@/services/cardService"
import { GameExecutionService } from "./services/gameExecutionService"
import { GameBoard, PlayerSelector, RobotControls, PlayerHand, ExecuteButton } from "./components"
import { getUser, UserSession } from "@/app/services/auth"
import { useRouter, useParams } from "next/navigation"
import { boardService } from "@/services/boardService"
import { checkpointService } from "@/services/checkpointService"
import { Board, BoardPlayer, Checkpoint } from "@/types/api"
import { wsClient } from "@/app/services/websocket/wsClient"
import { gameService } from "@/services/gameService"

export default function Gamify() {
  const params = useParams()
  const routeGameId = (params?.id as string) ?? defaultGameVariable.gameId
  const [loading, setLoading] = useState(true)
  const [board, setBoard] = useState<Board | null>(null)
  const [players, setPlayers] = useState<BoardPlayer[]>([])
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([])
  const [visitedCheckpoints, setVisitedCheckpoints] = useState<Record<string, number[]>>({})
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
  const [playerHands, setPlayerHands] = useState<Record<string, HandCard[]>>({})
  const [programmingCards, setProgrammingCards] = useState<ProgrammingCard[]>([])
  const [isProgrammingLocked, setProgrammingLocked] = useState(false)
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)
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

  // Cleanup checkpoint progress when leaving the game
  useEffect(() => {
    return () => {
      // Clear checkpoint progress when component unmounts (leaving the game)
      checkpointService.clearCheckpointProgress(routeGameId)
    }
  }, [routeGameId])

  useEffect(() => {
    const unsubscribeCallbacks: (() => void)[] = []
    const unsubscribeGame = wsClient.subscribeToGame(routeGameId, (event) => {
      console.log(`📡 Game Event for ${routeGameId}:`, event)

      if (event.type === 'GAME_STATUS_CHANGED' && hasStatusPayload(event.payload)) {
        console.log('🎮 Game Status Changed:', {
          gameId: event.gameId,
          status: event.payload.status,
        })
      }
    })
    unsubscribeCallbacks.push(unsubscribeGame)

    return () => {
      unsubscribeCallbacks.forEach(unsubscribe => unsubscribe())
    }
  }, [routeGameId])

  useEffect(() => {
    setUser(getUser())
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
            return { id: (idx + 1).toString(), name: gp.name, color: gp.color, pion: fig }
          })

          setPlayers(playersFromBoard)

          // Load checkpoints
          const checkpointData = await checkpointService.getCheckpoints()
          setCheckpoints(checkpointData)

          // Load visited checkpoints from localStorage
          const visitedData = checkpointService.getVisitedCheckpoints(routeGameId)
          setVisitedCheckpoints(visitedData)

          // initialize hands for those players immediately
          const initialHands: Record<string, HandCard[]> = {}
          playersFromBoard.forEach(player => {
            initialHands[player.id] = cardService.getPlayerHand(player.id)
          })
          setPlayerHands(initialHands)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [routeGameId, router, user])

  // Get current player's hand and sync with cardService
  const currentPlayerHand = activePlayerId ? cardService.getPlayerHand(activePlayerId) : []

  // Update local state when active player changes to ensure UI reflects latest state
  useEffect(() => {
    if (activePlayerId) {
      const latestHand = cardService.getPlayerHand(activePlayerId)
      setPlayerHands(prev => ({
        ...prev,
        [activePlayerId]: latestHand
      }))
    }
  }, [activePlayerId])

  const updatePlayer = (id: string, newPion: Figure) => {
    setPlayers(prev =>
      prev.map(p => (p.id === id ? { ...p, pion: newPion } : p))
    )
  }

  // Check if any player has visited a checkpoint (enforcing sequential order)
  const checkCheckpointVisits = (updatedPlayers: BoardPlayer[]) => {
    updatedPlayers.forEach(player => {
      if (!player.pion) return
      
      const playerPosition = player.pion.position
      const checkpointAtPosition = checkpoints.find(
        cp => cp.position[0] === playerPosition[0] && cp.position[1] === playerPosition[1]
      )
      
      if (checkpointAtPosition) {
        const playerVisitedCheckpoints = visitedCheckpoints[player.id] || []
        
        // Check if this checkpoint can be visited in sequence
        const canVisitCheckpoint = (checkpointNumber: number, visited: number[]) => {
          // Checkpoint 1 can always be visited
          if (checkpointNumber === 1) return true
          
          // For checkpoint 2, player must have visited checkpoint 1
          if (checkpointNumber === 2) return visited.includes(1)
          
          // For checkpoint 3, player must have visited checkpoints 1 and 2
          if (checkpointNumber === 3) return visited.includes(1) && visited.includes(2)
          
          return false
        }
        
        // Only mark as visited if not already visited AND in correct sequence
        if (!playerVisitedCheckpoints.includes(checkpointAtPosition.number) && 
            canVisitCheckpoint(checkpointAtPosition.number, playerVisitedCheckpoints)) {
          
          // Mark in localStorage
          checkpointService.markCheckpointVisited(routeGameId, player.id, checkpointAtPosition.number)
          
          // Update local state
          setVisitedCheckpoints(prev => ({
            ...prev,
            [player.id]: [...(prev[player.id] || []), checkpointAtPosition.number]
          }))
          
          // TODO: Post to server when API is ready
          checkpointService.postCheckpointProgress(routeGameId, player.id, checkpointAtPosition.number)
          
          console.log(`Player ${player.id} visited checkpoint ${checkpointAtPosition.number} (sequence: ${playerVisitedCheckpoints.length + 1})`)
        } else if (!playerVisitedCheckpoints.includes(checkpointAtPosition.number)) {
          console.log(`Player ${player.id} cannot visit checkpoint ${checkpointAtPosition.number} - must complete sequence first`)
        }
      }
    })
  }

  const handleMove = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player || !player.pion) return
    player.pion.move_button()
    const updatedPlayer = Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    updatePlayer(player.id, updatedPlayer)
    
    // Check for checkpoint visits after move
    const updatedPlayers = players.map(p => p.id === id ? { ...p, pion: updatedPlayer } : p)
    checkCheckpointVisits(updatedPlayers)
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

    // Auto-fill and execute for each player in order
    for (const player of players) {
      const playerHand = cardService.getPlayerHand(player.id)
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
        cardService.updatePlayerHand(player.id, updatedHand)
      }

      const programming = cardService.getProgrammingCards(selectedCards)

      console.log(`Executing ${programming.length} cards for Player ${player.id}:`, programming)

      // Execute all 5 cards for this player
      for (let round = 0; round < programming.length; round++) {
        const card = programming[round]
        if (!card) continue

        const currentPlayer = playersCopy.find(p => p.id === player.id)
        if (!currentPlayer) continue

        const occupiedBefore = getOccupied(player.id)

        // Execute the card using the GameExecutionService
        GameExecutionService.executeCard(card, currentPlayer, occupiedBefore)

        // Handle AGAIN card logic
        if (card.type === 'AGAIN' && round > 0) {
          const prevCard = programming[round - 1]
          if (prevCard) {
            GameExecutionService.executeCard(prevCard, currentPlayer, occupiedBefore)
          }
        }
        updatePlayer(player.id, currentPlayer.pion)
        // small delay so animation can be perceived
        await new Promise(r => setTimeout(r, 300))
        
        // Check for checkpoint visits after each card execution
        checkCheckpointVisits(playersCopy)
      }
    }

    // Clear all players' programming after execution
    for (const player of players) {
      const playerHand = cardService.getPlayerHand(player.id)
      const clearedHand = playerHand.map((card: HandCard) => ({ ...card, selected: false }))
      cardService.updatePlayerHand(player.id, clearedHand)
    }

    // Refresh local state
    const refreshedHands: Record<string, HandCard[]> = {}
    players.forEach(player => {
      refreshedHands[player.id] = cardService.getPlayerHand(player.id)
    })
    setPlayerHands(refreshedHands)
    setProgrammingLocked(false)
  }

  const handleCardSelect = (cardId: string) => {
    if (!activePlayerId || isProgrammingLocked) return
    const selectedCount = currentPlayerHand.filter((card: HandCard) => card.selected).length
    const isSelected = currentPlayerHand.find((card: HandCard) => card.id === cardId)?.selected
    if (!isSelected && selectedCount < 5) {
      const updatedHand = cardService.selectCardForPlayer(activePlayerId, cardId)
      setPlayerHands(prev => ({
        ...prev,
        [activePlayerId]: updatedHand
      }))
    } else if (isSelected) {
      const updatedHand = cardService.deselectCardForPlayer(activePlayerId, cardId)
      setPlayerHands(prev => ({
        ...prev,
        [activePlayerId]: updatedHand
      }))
    }
  }

  const handleExecuteCards = () => {
    if (!activePlayerId || isProgrammingLocked) return
    setProgrammingLocked(true)
    const selectedCards = cardService.getSelectedCards(activePlayerId)
    const programming = cardService.getProgrammingCards(selectedCards)
    setProgrammingCards(programming)

    // Execute the programming cards
    handleExecute()
  }

  async function startGame(gameId: string) {

    try {
      const res = await gameService.start({ userId: user!.userId, gameId })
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

  const activePlayer = players.find(p => p.id === activePlayerId) || null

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
      <GameBoard board={board!} players={players} checkpoints={checkpoints} visitedCheckpoints={visitedCheckpoints} />

      {user && board && user.userId === board.ownerId && board.status === 'LOBBY' && players.length >= 2 && (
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

      {/* Player Selector */}
      <PlayerSelector
        players={players}
        activePlayerId={activePlayerId}
        onPlayerSelect={setActivePlayerId}
      />

      {/* Controls for active player */}
      <RobotControls
        activePlayer={activePlayer}
        onMove={handleMove}
        onRotate={handleOrientation}
      />

      {/* Player Hand */}
      {
        activePlayerId && (
          <PlayerHand
            playerId={activePlayerId}
            playerHand={currentPlayerHand}
            onCardSelect={handleCardSelect}
          />
        )
      }

      {/* Execute Button */}
      <ExecuteButton
        players={players}
        playerHands={playerHands}
        onExecute={handleExecute}
      />
    </div >
  )
}

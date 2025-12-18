"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard } from "@/services/cardService"
import { LobbyView, GameView } from "./components"
import { getSession } from "@/services/auth"
import type { UserSession } from "@/types/api"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { boardService } from "@/services/boardService"
import { Board, BoardPlayer, Direction, BoardElement } from "@/types/api"
import { gameService } from "@/services/gameService"
import { roundService } from "@/services/roundService"
import { useRoundEvents, useLobbyEvents, useGameEvents } from "@/websocket/hooks"
import { isInteractiveEvent, type InteractiveEvent } from "@/websocket/types"
import { wsClient } from "@/websocket/client"
import { getReturnUrl, clearReturnUrl } from "@/services/returnUrlService"
import NotificationToast from "@/components/NotificationToast"
import { movementService, StructuredPlayerMovement } from "@/services/movementService"
import { getCardByType } from "../../../services/cardData"
import { serverToClientMap } from "@/types/cards"

export default function Gamify() {
  const params = useParams()
  const searchParams = useSearchParams()
  const routeGameId = (params?.id as string) ?? defaultGameVariable.gameId
  const [loading, setLoading] = useState(true)
  const [displayCards, setDisplayCards] = useState(true)
  const [board, setBoard] = useState<Board | null>(null)
  const [roundBoard, setRoundBoard] = useState<Board | null>(null)
  const [phase, setPhase] = useState<string>("PROGRAMMING")
  const [players, setPlayers] = useState<BoardPlayer[]>([])
  const [roundPlayers, setRoundPlayers] = useState<BoardPlayer[]>([])
  const [activePlayer, setActivePlayer] = useState<BoardPlayer | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [playerCards, setPlayerCards] = useState<Record<string, (HandCard | null | 'FELL')[]>>({})
  const [registerSlots, setRegisterSlots] = useState<(HandCard | null)[]>([null, null, null, null, null])
  const [submittedRegisters, setSubmittedRegisters] = useState<(HandCard | null)[]>([null, null, null, null, null])
  const [isProgrammingLocked, setProgrammingLocked] = useState(false)
  const [user, setUser] = useState<UserSession | null | undefined>(undefined)
  const [gameEnded, setGameEnded] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<string | null>(null)
  const [phaseNotification, setPhaseNotification] = useState<string | null>(null)
  const [currentRoundId, setCurrentRoundId] = useState<string | null>(null)
  const [programmingTimerRemaining, setProgrammingTimerRemaining] = useState<number | null>(null)
  const [programmingTimerActive, setProgrammingTimerActive] = useState(false)

  const [winnerName, setWinnerName] = useState<string | null>(null)

  const [notification, setNotification] = useState<{ message: string; type: 'info' | 'success' | 'error' | 'warning' } | null>(null)

  const [hasAttemptedAutoJoin, setHasAttemptedAutoJoin] = useState(false)
  const router = useRouter()

  // Interactive card WS state
  const [interactiveRequest, setInteractiveRequest] = useState<InteractiveEvent['payload'] | null>(null)
  const [interactiveWaitingFor, setInteractiveWaitingFor] = useState<string | null>(null)


  /*
    Author: Nathan Ferreira, s243231
  */
  // Narrower helper for WebSocket payloads used on this page
  function hasStatusPayload(p: unknown): p is { status: string } {
    return typeof p === "object" && p !== null && typeof (p as Record<string, unknown>).status === "string"
  }

  const showNotification = useCallback((message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    setNotification({ message, type })
  }, [])

  /*
  Author: Nathan Ferreira, s243231
  */
  // Ensure WebSocket connection for this page (for direct navigation)
  useEffect(() => {
    wsClient.connect()
    return () => {
      wsClient.disconnect()
    }
  }, [])

  // Use ref for board to access latest state in callbacks without re-subscribing
  const boardRef = useRef<Board | null>(null)
  useEffect(() => {
    boardRef.current = board
  }, [board])

  /*
  Authors: 
  Nathan Ferreira, s243231
  Simon
  */
  // Subscribe to game events (status changes, etc.)
  useGameEvents(routeGameId, async (event) => {
    console.log(`📡 Game Event for ${routeGameId}:`, event)

    if (event.type === "GAME_STATUS_CHANGED" && hasStatusPayload(event.payload)) {
      const payload = event.payload as { status: string }
      console.log("🎮 Game Status Changed:", {
        gameId: event.gameId,
        status: payload.status,
      })

      if (payload.status) {
        setBoard((prev) => (prev ? { ...prev, status: payload.status } : prev))
        setRoundBoard((prev) => (prev ? { ...prev, status: payload.status } : prev))
      }

      // Check if game was ended and current user is not the host
      if (payload.status === "FINISHED" && user) {
        setGameEnded(true)
      }
    } else if (event.type === "CHECKPOINT_REACHED") {
      const payload = event.payload as { playerName: string; checkpointNumber: number }
      showNotification(`${payload.playerName} reached checkpoint ${payload.checkpointNumber}!`, 'success')
      // Refresh board to reflect new checkpoint status
      refreshBoardData()
    } else if (event.type === "PLAYER_FINISHED_PROGRAMMING") {
      const payload = event.payload as { userName: string }
      showNotification(`${payload.userName} is ready!`, 'info')
    } else if (event.type === "WINNER_SELECTED") {
      const winners = event.payload as string
      setWinnerName(winners)
      setGameEnded(true)
      // Show a persistent success notification for the winner
      showNotification(`🏆 WINNER: ${winners} 🏆`, 'success')
    } else if (isInteractiveEvent(event as unknown as InteractiveEvent)) {
      // Interactive choice request coming from backend
      const interactiveEvent = event as unknown as InteractiveEvent

      // Waiting for 4s because the activation ws has been triggered before and it waits for 3s
      await new Promise((resolve) => setTimeout(resolve, 4000))

      // Update board and players with current player positions
      if (interactiveEvent.payload.currentPlayerPositions && interactiveEvent.payload.currentPlayerPositions.length > 0) {
        const currentPositions = interactiveEvent.payload.currentPlayerPositions

        // Update board spaces with new player positions
        setBoard((prevBoard) => {
          if (!prevBoard || !prevBoard.spaces) return prevBoard

          const newSpaces = [...prevBoard.spaces]

          // Remove all players from current spaces
          newSpaces.forEach(space => {
            space.elements = space.elements.filter(el => el.type !== 'player')
          })

          // Add players to their new positions
          currentPositions.forEach(pos => {
            const spaceIndex = newSpaces.findIndex(s => s.x === pos.x && s.y === pos.y)
            if (spaceIndex !== -1) {
              const playerElement: BoardElement = {
                id: pos.playerId,
                type: 'player',
                userId: pos.playerId,
                heading: pos.heading,
                name: pos.playerName,
              }
              newSpaces[spaceIndex].elements.push(playerElement)
            }
          })

          return { ...prevBoard, spaces: newSpaces }
        })

        // Update players state with new headings
        setPlayers((prevPlayers) => {
          return prevPlayers.map(player => {
            const position = currentPositions.find(pos => pos.playerId === player.id)
            if (position) {
              return { ...player, heading: position.heading as Direction }
            }
            return player
          })
        })
      }

      // Determine which board player this is for
      const targetPlayer = players.find(p => p.id === interactiveEvent.payload.playerId)

      // If this client controls that robot, open the choice modal
      if (activePlayer && activePlayer.id === interactiveEvent.payload.playerId) {
        setInteractiveRequest(interactiveEvent.payload)
        setInteractiveWaitingFor(null)
        showNotification("You need to choose how your interactive card should behave.", "info")
      } else {
        // Some other player must decide; show waiting banner + toast
        const displayName = targetPlayer?.name ?? 'another player'
        setInteractiveRequest(null)
        setInteractiveWaitingFor(displayName)
        showNotification(`Waiting for ${displayName} to pick an interactive card...`, "info")
      }
    }

    if (event.type === "PROGRAMMING_TIMER_STARTED") {
      const payload = event.payload as { roundId: string; seconds: string }

      setProgrammingTimerRemaining(Number(payload.seconds))
      setProgrammingTimerActive(true)
    } else if (event.type === "PROGRAMMING_TIME_EXPIRED") {
      setProgrammingTimerRemaining(0)
      setProgrammingTimerActive(false)
    } else if (event.type === "PLAYER_AUTO_PROGRAMMED") {
      const payload = event.payload as { playerId: string }

      if (payload.playerId === activePlayer?.id) {
        setDisplayCards(false)
        setRegisterSlots([null, null, null, null, null])
        setProgrammingLocked(false)
      }
    }

    // Handle explicit game ended event
    if (event.type === "GAME_ENDED" && user) {
      const currentBoard = boardRef.current
      if (currentBoard && user.user.id !== currentBoard.ownerId) {
        setGameEnded(true)
      }
    }
  })

  /*
    Authors:
    Nathan Ferreira, s243231
    Simon
  */
  // Refresh board data and update player list
  const refreshBoardData = useCallback(async () => {
    try {
      const data = await boardService.getBoard({ gameId: routeGameId })

      const gamePlayers: BoardPlayer[] = data.players ?? []
      const playersFromBoard: BoardPlayer[] = []
      const spaces = data.spaces || []

      for (const s of spaces) {
        const els = Array.isArray(s.elements) ? s.elements : []
        const playerElements = els.filter(e => e.type === 'player')
        for (const player of playerElements) {
          const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
          if (gp) {
            const direction = player.heading ?? 'SOUTH'
            playersFromBoard.push({ ...gp, id: player.id, heading: direction, checkpointsPassed: player.checkpointsPassed ?? 0 })
          }
        }
      }

      setBoard(data)
      setPlayers(playersFromBoard)

      // Keep phase in sync with backend when refreshing board data
      if (data.phase) {
        setPhase(data.phase)
        setCurrentPhase(data.phase)
      }

      // Update active player if current user is still in the game
      if (user) {
        const player = playersFromBoard.find((p) => p.user?.id === user.user.id)
        if (player) {
          setActivePlayer(player)
        }
      }
    } catch (error) {
      console.error('Failed to refresh board data:', error)
    }
  }, [routeGameId, user])

  // Handle lobby events - centralized in page.tsx
  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
  const handleLobbyEvent = async (event: { type: string; payload?: { username?: string; status?: string } }) => {
    console.log('📡 Lobby Event:', event)

    if (event.type === 'USER_JOINED_LOBBY') {
      const username = event.payload?.username || 'A player'
      showNotification(`${username} joined the lobby`, 'info')

      // Add a small delay to ensure database transaction is committed
      await new Promise(resolve => setTimeout(resolve, 300))

      await refreshBoardData()
    } else if (event.type === 'GAME_STATUS_CHANGED') {
      // Game status changed - will be handled by the game event subscription
      console.log('Game status changed in lobby:', event.payload)
    }
  }

  useEffect(() => {
    if (!programmingTimerActive || programmingTimerRemaining === null) return

    const id = setInterval(() => {
      setProgrammingTimerRemaining((prev: number | null) =>
        prev !== null ? Math.max(prev - 1, 0) : prev
      )
    }, 1000)

    return () => clearInterval(id)
  }, [programmingTimerActive])

  // Subscribe to lobby events - centralized in page.tsx
  useLobbyEvents(routeGameId, handleLobbyEvent)

  /*
  Authors:
  ?
  Nathan Ferreira, s243231
*/
  // Use the useRoundEvents hook for round phase changes
  useRoundEvents(routeGameId, async (event) => {
    console.log(`📡 Round Event for game ${routeGameId}:`, event)

    if (event.type === "ROUND_PHASE_CHANGED") {
      const phase = event.payload.phase

      // Update current phase
      setCurrentPhase(phase)

      // Display notification and handle UI based on phase
      if (phase === "PROGRAMMING") {
        const boardCopy: Board = JSON.parse(JSON.stringify(board))
        setRoundBoard({ ...boardCopy, status: "IN_PROGRESS" })
        setRoundPlayers([...players])
        setPhaseNotification("Programming Phase - Select your cards!")
        setDisplayCards(true)
        const newPlayerCards: Record<string, (HandCard | null)[]> = {}
        players.forEach(p => {
          newPlayerCards[p.id] = [null, null, null, null, null]
        })

        setPlayerCards(newPlayerCards)
        setPhase("PROGRAMMING")
        // Reset local programming timer when entering programming;
        // it will be (re)started by PROGRAMMING_TIMER_STARTED events.
        setProgrammingTimerRemaining(30)
        setProgrammingTimerActive(false)
      } else if (phase === "ACTIVATION") {
        setPhaseNotification("Activation Phase - Watch your robot move!")
        setPhase("ACTIVATION")
        setInteractiveWaitingFor(null)

        try {
          // wait 3 seconds before proceeding (so animations/updates can settle)
          await new Promise((resolve) => setTimeout(resolve, 3000))
          // Refresh board data (which will trigger checkpoint notifications if any)
          await refreshBoardData()
        } catch (err) {
          console.error("Failed to fetch board on ACTIVATION phase", err)
        }
      }

      // Whenever we leave the programming phase, make sure the local timer is stopped
      if (phase !== "PROGRAMMING") {
        setDisplayCards(false)
        setRegisterSlots([null, null, null, null, null])
        setProgrammingTimerRemaining(null)
        setProgrammingTimerActive(false)
      }
    }
  })

  /*
    Author: Nathan Ferreira, s243231
  */
  const executeSimultaneousMoves = (simultaneousMoves: StructuredPlayerMovement[], originalBoard: Board, newPlayerCards: Record<string, (HandCard | 'FELL' | null)[]>) => {
    const spaces = originalBoard.spaces || []
    // Implementation of move execution logic
    for (const move of simultaneousMoves) {
      const { stepNumber, command, playerId, heading, from, to } = move
      const clientCommand = serverToClientMap[command] || command
      const card = getCardByType(clientCommand)
      // Update playerCards for visual representation
      if (card && stepNumber % 1 === 0 && stepNumber >= 1 && stepNumber <= 5) {
        newPlayerCards[playerId][stepNumber - 1] = { ...card, selected: true, id: '' }
      }

      const originalSpace = spaces.find(s => s.x === from.x && s.y === from.y)
      const originalSpaceIndex = spaces.findIndex(s => s.x === from.x && s.y === from.y)
      const playerElement = originalSpace?.elements.find(el => el.id === playerId)

      // Differentiate between move and rotate
      if (from.x !== to.x || from.y !== to.y) {
        const destinationSpace = spaces.find(s => s.x === to.x && s.y === to.y)
        const destinationSpaceIndex = spaces.findIndex(s => s.x === to.x && s.y === to.y)
        const newOriginalSpace = originalSpace && playerElement ? {
          ...originalSpace,
          elements: originalSpace.elements.filter(el => el.id !== playerId)
        } : originalSpace
        const newDestinationSpace = destinationSpace && playerElement ? {
          ...destinationSpace,
          elements: [...destinationSpace.elements, { ...playerElement, heading }]
        } : destinationSpace
        spaces[originalSpaceIndex] = newOriginalSpace!
        spaces[destinationSpaceIndex] = newDestinationSpace!
      } else if (heading) {
        const filteredSpaceElements = originalSpace?.elements.filter(el => el.id !== playerId)
        const newOriginalSpace = originalSpace && playerElement ? {
          ...originalSpace,
          elements: [...filteredSpaceElements!, { ...playerElement, heading }]
        } : originalSpace
        spaces[originalSpaceIndex] = newOriginalSpace!
      }
      // Update players state
      setPlayers(prevPlayers => {
        return prevPlayers.map(p => {
          if (p.id === playerId) {
            return {
              ...p,
              heading
            }
          }
          return p
        })
      })
    }
  }

  /*
    Author: Nathan Ferreira, s243231
  */
  const replayMoves = async () => {
    let moves: StructuredPlayerMovement[] = []
    try {
      moves = await movementService.getStructuredMoves(board?.latestRoundId || "")
    } catch (error) {
      console.error('Failed to fetch structured moves for replay:', error)
      return
    }
    if (!moves || moves.length === 0) return

    // Initialize playerCards with commands from moves
    const newPlayerCards: Record<string, (HandCard | null | 'FELL')[]> = {}
    players.forEach(p => {
      newPlayerCards[p.id] = [null, null, null, null, null]
    })

    setPlayerCards(newPlayerCards)

    const originalBoard: Board = JSON.parse(JSON.stringify(roundBoard))
    setBoard(originalBoard)
    setPlayers([...roundPlayers])
    await new Promise(resolve => setTimeout(resolve, 1000))

    // Execute movements step by step
    let simultaneousMoves: StructuredPlayerMovement[] = []
    for (const move of moves) {
      if (move.command) {
        if (simultaneousMoves.length && simultaneousMoves[0].stepNumber % 0.5 !== 0) { // This is a player collision move
          simultaneousMoves.push(move)
        } else if (simultaneousMoves.length) { // This is conveyor belts from the previous step
          executeSimultaneousMoves(simultaneousMoves, originalBoard, newPlayerCards)
          // Add a small delay between movements for visual effect
          await new Promise(resolve => setTimeout(resolve, 1500))
          simultaneousMoves = [move]
        } else {
          simultaneousMoves = [move]
        }
        executeSimultaneousMoves(simultaneousMoves, originalBoard, newPlayerCards)
        // Add a small delay between movements for visual effect
        await new Promise(resolve => setTimeout(resolve, 1500))
        simultaneousMoves = []
      } else { // If no command, this means it's a player collsion or conveyor belt move
        simultaneousMoves.push(move)
      }
    }
    // Execute any remaining simultaneous moves
    if (simultaneousMoves.length) {
      executeSimultaneousMoves(simultaneousMoves, originalBoard, newPlayerCards)
      // Add a small delay between movements for visual effect
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    players.forEach(p => {
      for (let i = 0; i < newPlayerCards[p.id].length; i++) {
        if (newPlayerCards[p.id][i] === null) newPlayerCards[p.id][i] = 'FELL'
      }
    })

    const data: Board = await boardService.getBoard({ gameId: routeGameId })
    setBoard(data)

    const gamePlayers: BoardPlayer[] = data.players ?? []

    const playersFromBoard: BoardPlayer[] = []
    const spaces = data.spaces || []
    for (const s of spaces) {
      const els = Array.isArray(s.elements) ? s.elements : []
      const playerElements = els.filter(e => e.type === 'player')
      for (const player of playerElements) {
        const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
        if (gp) {
          const direction = player.heading ?? 'SOUTH'
          playersFromBoard.push({ ...gp, id: player.id, heading: direction, checkpointsPassed: player.checkpointsPassed ?? 0 })
        }
      }
    }

    setPlayers(playersFromBoard)
  }

  useEffect(() => {
    setUser(getSession())
  }, [])

  // Auto-join logic when user arrives via invite
  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
  useEffect(() => {
    if (user === undefined || !user || !board || hasAttemptedAutoJoin) return
    if (board.status !== 'LOBBY') return

    // Check if user came via invite link
    const checkInviteIntent = (): boolean => {
      if (typeof window === 'undefined') return false
      // Check query param
      const inviteParam = searchParams.get('invite')
      if (inviteParam === 'true') return true
      // Check sessionStorage for invite URL
      const storedReturnUrl = getReturnUrl(null, '')
      if (storedReturnUrl && storedReturnUrl.includes('/invite')) return true
      return false
    }

    // Clear invite flag from URL and sessionStorage
    const clearInviteFlag = () => {
      if (typeof window !== 'undefined') {
        clearReturnUrl()
        // Remove invite param from URL without reload
        const url = new URL(window.location.href)
        url.searchParams.delete('invite')
        window.history.replaceState({}, '', url.toString())
      }
    }

    const isInvite = checkInviteIntent()
    if (!isInvite) return

    // Check if user is already in the game
    const userInGame = players.some((p) => p.user?.id === user.user.id)
    if (userInGame) {
      clearInviteFlag()
      return
    }

    // Attempt to auto-join
    const attemptAutoJoin = async () => {
      setHasAttemptedAutoJoin(true)

      try {
        // Get available colors
        const availableColours = await gameService.listColours({ gameId: routeGameId })

        if (availableColours.length === 0) {
          showNotification('Game is full. Cannot join.', 'error')
          clearInviteFlag()
          return
        }

        // Pick a random available color
        const randomColour = availableColours[Math.floor(Math.random() * availableColours.length)]

        // Join the game
        const res = await gameService.join({
          userId: user.user.id,
          gameId: routeGameId,
          colour: randomColour,
        })

        if (res.status === 200) {
          showNotification('Successfully joined the game!', 'success')
          // Refresh board data to show the new player
          await refreshBoardData()
        } else {
          showNotification(`Failed to join game: ${res.message || 'unknown error'}`, 'error')
        }
      } catch (error) {
        console.error('Auto-join failed:', error)
        const errorMessage = error instanceof Error ? error.message : 'Failed to join game'
        showNotification(errorMessage, 'error')
      } finally {
        clearInviteFlag()
      }
    }

    attemptAutoJoin()
  }, [user, board, players, routeGameId, hasAttemptedAutoJoin, searchParams, refreshBoardData, showNotification])

  /*
    Authors:
    Nathan Ferreira, s243231
  */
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
        setRoundBoard(data)

        // Initialize phase state from backend so refreshes get the correct phase
        if (data.phase) {
          setPhase(data.phase)
          setCurrentPhase(data.phase)
        } else if (data.status === "IN_PROGRESS") {
          // Fallback: Do nothing
        }

        // Check if game is finished and user is not the host
        if (data.status === "FINISHED" && user && user.user.id !== data.ownerId) {
          setGameEnded(true)
        }

        const gamePlayers: BoardPlayer[] = data.players ?? []

        const playersFromBoard: BoardPlayer[] = []
        const spaces = data.spaces || []
        for (const s of spaces) {
          const els = Array.isArray(s.elements) ? s.elements : []
          const playerElements = els.filter(e => e.type === 'player')
          for (const player of playerElements) {
            const gp = gamePlayers.find(gp => gp.user?.id === player.userId)
            if (gp) {
              const direction = player.heading ?? 'SOUTH'
              playersFromBoard.push({ ...gp, id: player.id, heading: direction, checkpointsPassed: player.checkpointsPassed ?? 0 })
            }
          }
        }

        setPlayers(playersFromBoard)
        setRoundPlayers(playersFromBoard)

        // Initialize playerCards with 5 empty slots for each player
        const initialPlayerCards: Record<string, (HandCard | null)[]> = {}
        playersFromBoard.forEach(p => {
          initialPlayerCards[p.id] = [null, null, null, null, null]
        })
        setPlayerCards(initialPlayerCards)

        const player = playersFromBoard.find((p) => p.user?.id === user.user.id)
        if (player) {
          setActivePlayer(player)
          const storageKey = `player-hand-${routeGameId}-${player.id}`
          const savedHand = localStorage.getItem(storageKey)
          if (savedHand) {
            setPlayerHand(JSON.parse(savedHand))
          } else {
            try {
              const initialHand = await cardService.getPlayerHandAsync(player.id, 9, routeGameId)
              setPlayerHand(initialHand)
              localStorage.setItem(storageKey, JSON.stringify(initialHand))
            } catch {
              console.warn("Failed to fetch player hand from backend")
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


  /*
    Authors:
    Oscar Cronvall, s252241
    Nathan Ferreira, s243231
  */
  const handleExecute = async () => {

    if (!activePlayer) return

    // Avoid submitting if the programming timer has already expired
    if (programmingTimerRemaining !== null && programmingTimerRemaining <= 0) {
      console.warn('Programming phase has ended; ignoring submit')
      return
    }

    const selectedCards = registerSlots.filter((slot) => slot !== null)
    for (const sel of selectedCards) {
      for (const card of playerHand) {
        if (card.id === sel.id) {
          card.selected = true
          card.register = sel.register
          break
        }
      }
    }

    // Auto-fill remaining cards if less than 5 selected
    if (selectedCards.length < 5) {
      const usedCardIds = new Set(selectedCards.map((card) => card.id))
      const unselectedCards = playerHand.filter((card: HandCard) => !usedCardIds.has(card.id))
      const neededCards = 5 - selectedCards.length
      // Randomly select from unselected cards
      const shuffledUnselected = [...unselectedCards].sort(() => Math.random() - 0.5)
      const autoSelected = shuffledUnselected.slice(0, neededCards).map((card: HandCard, i: number) => ({
        ...card,
        register: selectedCards.length + i + 1,
      }))
      for (const sel of autoSelected) {
        for (const card of playerHand) {
          if (card.id === sel.id) {
            card.selected = true
            card.register = sel.register
            break
          }
        }
      }
    }

    // Snapshot submitted registers for later interactive decisions
    const submitted: (HandCard | null)[] = [null, null, null, null, null]
    for (const card of playerHand) {
      if (card.selected && card.register && card.register >= 1 && card.register <= 5) {
        submitted[card.register - 1] = { ...card }
      }
    }
    setSubmittedRegisters(submitted)
    if (typeof window !== "undefined") {
      const key = `submitted-registers-${routeGameId}-${activePlayer.id}`
      try {
        sessionStorage.setItem(key, JSON.stringify(submitted))
      } catch {
        // best-effort only
      }
    }

    try {
      console.log(`Submitting programming cards for Player ${activePlayer!.id} to backend`)
      await cardService.submitProgrammingCardsAsync(activePlayer!.id, playerHand, routeGameId)
    } catch (err) {
      console.warn("Backend programming submit failed; continuing with local execution", err)
    }

    setDisplayCards(false)

    try {
      const newHand = await cardService.getPlayerHandAsync(activePlayer!.id, 9, routeGameId)
      setPlayerHand(newHand)
      const storageKey = `player-hand-${routeGameId}-${activePlayer!.id}`
      localStorage.setItem(storageKey, JSON.stringify(newHand))
    } catch {
      console.warn("Failed to refresh player hand from backend")
    }

    setRegisterSlots([null, null, null, null, null]) // Reset register slots
    setProgrammingLocked(false)
  }

  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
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

  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
  const handleCardRemove = (slotIndex: number) => {
    if (!activePlayer || isProgrammingLocked) return

    setRegisterSlots((prev) => {
      const newSlots = [...prev]
      newSlots[slotIndex] = null
      return newSlots
    })
  }

  /**
   * Authors:
   * Oscar Cronvall, s252241
   */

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

  /*
    Author: Nathan Ferreira, s243231
  */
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

  /*
    Author: Nathan Ferreira, s243231
  */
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


  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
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

  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
  const handleInteractiveChoiceSubmit = (chosenCommand: string) => {
    if (!interactiveRequest || !activePlayer) return

    wsClient.sendInteractiveChoiceResponse?.(routeGameId, {
      playerId: activePlayer.id,
      roundId: interactiveRequest.roundId,
      cardIndex: interactiveRequest.cardIndex,
      chosenCommand,
    })

    setInteractiveRequest(null)
    setInteractiveWaitingFor(null)
  }

  // Restore submitted registers snapshot from sessionStorage (e.g. after refresh)
  /**
   * Authors:
   * Oscar Cronvall, s252241
   */
  useEffect(() => {
    if (!activePlayer) return
    if (typeof window === "undefined") return

    const key = `submitted-registers-${routeGameId}-${activePlayer.id}`
    const stored = sessionStorage.getItem(key)
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as (HandCard | null)[]
        if (Array.isArray(parsed) && parsed.length === 5) {
          setSubmittedRegisters(parsed)
        }
      } catch {
        // ignore corrupted data
      }
    } else {
      setSubmittedRegisters([null, null, null, null, null])
    }
  }, [activePlayer, routeGameId])

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "var(--text-3xl)",
        }}
      >
        Loading...
      </div>
    )
  }

  if (!board) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "var(--text-3xl)",
        }}
      >
        Game not found
      </div>
    )
  }

  return (
    <>
      <NotificationToast
        message={notification?.message ?? null}
        type={notification?.type}
        onClose={() => setNotification(null)}
      />

      {board.status === "LOBBY" ? (
        <LobbyView
          board={board}
          players={players}
          user={user ?? null}
          gameId={routeGameId}
          notification={null} // Handled by NotificationToast
          onStartGame={startGame}
          onEndGame={handleEndGame}
        />
      ) : (
        <GameView
          board={board}
          players={players}
          activePlayer={activePlayer}
          playerHand={playerHand}
          registerSlots={registerSlots}
          submittedRegisters={submittedRegisters}
          displayCards={displayCards}
          playerCards={playerCards}
          user={user ?? null}
          gameId={routeGameId}
          phase={phase}
          onCardDrop={handleCardDrop}
          onCardRemove={handleCardRemove}
          onCardReorder={handleCardReorder}
          onExecute={handleExecute}
          onEndGame={handleEndGame}
          onStartGame={startGame}
          onStartNextRound={startNextRound}
          onReplayMoves={replayMoves}
          gameEnded={gameEnded}
          winnerName={winnerName}
          currentPhase={currentPhase}
          phaseNotification={phaseNotification}
          interactiveRequest={interactiveRequest}
          interactiveWaitingFor={interactiveWaitingFor}
          onInteractiveChoiceSubmit={handleInteractiveChoiceSubmit}
          programmingTimerRemaining={programmingTimerRemaining}
        />
      )}
    </>
  )
}

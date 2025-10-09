"use client"

import { useState, useEffect } from "react"
import Board from "../board"
import Figure from "../pion"
import Antenna from "../antenna"

import { Player, createPlayers, defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard, type ProgrammingCard } from "@/services/cardService"
import { GameExecutionService } from "./services/gameExecutionService"
import { GameBoard, PlayerSelector, RobotControls, PlayerHand, ExecuteButton } from "./components"
import { CalibrateButton } from "../antenna"

export default function Gamify() {
  const { gameID, boardSpace, playerNumber } = defaultGameVariable

  const [board] = useState<Board>(new Board(boardSpace, [1, 1]))
  const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(playerNumber, boardSpace)
  )
  const [antenna, setAntenna] = useState<Antenna | null>(null)
  useEffect(() => {
    setAntenna(new Antenna("antenna-1"))
  }, [])
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
  const [playerHands, setPlayerHands] = useState<Record<string, HandCard[]>>({})
  const [programmingCards, setProgrammingCards] = useState<ProgrammingCard[]>([])

  // Initialize player hands when component mounts
  useEffect(() => {
    const initialHands: Record<string, HandCard[]> = {}
    players.forEach(player => {
      initialHands[player.id] = cardService.getPlayerHand(player.id)
    })
    setPlayerHands(initialHands)
  }, [players])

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

  const handleMove = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player) return
    player.pion.move_button()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const handleOrientation = (id: string) => {
    const player = players.find(p => p.id === id)
    if (!player) return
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
  }

  const handleCardSelect = (cardId: string) => {
    if (!activePlayerId) return
    
    const selectedCount = currentPlayerHand.filter((card: HandCard) => card.selected).length
    const isSelected = currentPlayerHand.find((card: HandCard) => card.id === cardId)?.selected
    
    // Only allow selection if card is not selected and we have less than 5 selected cards
    // No deselection allowed - once selected, it stays selected
    if (!isSelected && selectedCount < 5) {
      const updatedHand = cardService.selectCardForPlayer(activePlayerId, cardId)
      setPlayerHands(prev => ({
        ...prev,
        [activePlayerId]: updatedHand
      }))
    }
    // Remove deselection logic - cards cannot be deselected once chosen
  }

  const handleExecuteCards = () => {
    if (!activePlayerId) return
    
    const selectedCards = cardService.getSelectedCards(activePlayerId)
    const programming = cardService.getProgrammingCards(selectedCards)
    setProgrammingCards(programming)
    
    // Execute the programming cards
    handleExecute()
  }

  const activePlayer = players.find(p => p.id === activePlayerId) || null

  return (
    <div className="container" style={{
      minHeight: "100vh",
      padding: "var(--space-6) var(--space-2)",
      maxWidth: "1400px",
    }}>
      {/* Game Board */}
      {antenna && (
        <GameBoard board={board} players={players} antenna={antenna} />
      )}

      {/* Calibrate Sequence */}
      {antenna && (
        <CalibrateButton
          antenna={antenna}
          players={players}
          activePlayerId={activePlayerId}
        />
      )}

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
      {activePlayerId && (
        <PlayerHand 
          playerId={activePlayerId}
          playerHand={currentPlayerHand}
          onCardSelect={handleCardSelect}
        />
      )}

      {/* Execute Button */}
      <ExecuteButton 
        players={players}
        playerHands={playerHands}
        onExecute={handleExecute}
      />
    </div>
  )
}

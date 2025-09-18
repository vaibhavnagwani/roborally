"use client"

import { useState, useEffect } from "react"
import Board from "../board"
import Figure from "../pion"
import { Player, createPlayers, defaultGameVariable } from "../manipulate_"
import { cardService, type HandCard, type ProgrammingCard } from "../mocks/cards"
import { GameBoard, PlayerSelector, RobotControls, PlayerHand, ExecuteButton } from "./components"

export default function Gamify() {
  const { gameID, boardSpace, playerNumber } = defaultGameVariable

  const [board] = useState<Board>(new Board(boardSpace, [1, 1]))
  const [players, setPlayers] = useState<Player[]>(() =>
    createPlayers(playerNumber, boardSpace)
  )
  const [activePlayerId, setActivePlayerId] = useState<string | null>(null)
  const [playerHand, setPlayerHand] = useState<HandCard[]>([])
  const [programmingCards, setProgrammingCards] = useState<ProgrammingCard[]>([])

  // Initialize player hand when active player changes
  useEffect(() => {
    if (activePlayerId) {
      const hand = cardService.getPlayerHand(activePlayerId)
      setPlayerHand(hand)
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
    player.pion.change_orientation()
    updatePlayer(
      player.id,
      Object.assign(Object.create(Object.getPrototypeOf(player.pion)), player.pion)
    )
  }

  const handleCardSelect = (cardId: string) => {
    if (!activePlayerId) return
    
    const selectedCount = playerHand.filter(card => card.selected).length
    const isSelected = playerHand.find(card => card.id === cardId)?.selected
    
    // Allow selection if card is not selected and we have less than 5 selected cards
    if (!isSelected && selectedCount < 5) {
      const updatedHand = cardService.selectCard(playerHand, cardId)
      setPlayerHand(updatedHand)
    } else if (isSelected) {
      // Deselect the card
      const updatedHand = cardService.deselectCard(playerHand, cardId)
      setPlayerHand(updatedHand)
    }
  }


  const handleExecuteCards = () => {
    if (!activePlayerId) return
    
    const selectedCards = cardService.getSelectedCards(activePlayerId)
    const programming = cardService.getProgrammingCards(selectedCards)
    setProgrammingCards(programming)
    
    // Here you would typically execute the programming cards
    console.log('Executing programming cards:', programming)
  }

  const activePlayer = players.find(p => p.id === activePlayerId) || null

  return (
    <div className="container" style={{
      minHeight: "100vh",
      padding: "var(--space-6) var(--space-2)",
      maxWidth: "1400px",
    }}>
      {/* Game Board */}
      <GameBoard board={board} players={players} />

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
          playerHand={playerHand}
          onCardSelect={handleCardSelect}
          onExecuteCards={handleExecuteCards}
        />
      )}


      {/* Execute Button */}
      <ExecuteButton 
        activePlayerId={activePlayerId}
        playerHand={playerHand}
        onExecute={handleExecuteCards}
      />
    </div>
  )
}

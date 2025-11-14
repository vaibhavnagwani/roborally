"use client"

import { useState, useEffect, memo } from 'react'
import Link from 'next/link'
import type { Game, User } from '@/types/api'
import styles from './GameList.module.css'

interface GameListProps {
  games: Game[]
  currentUser: User | null
  onJoinGame?: (gameId: string) => void
  showPagination?: boolean
  itemsPerPage?: number
  showFilters?: boolean
  recentlyUpdatedGameIds?: Set<string>
}

interface GameDisplayData {
  id: string
  name: string
  status: string
  playerCount: string
  playerNames: string
  isJoinable: boolean
  isUserInGame: boolean
  actionButton: 'join' | 'open' | 'view' | 'none'
}

function transformGameForDisplay(game: Game, userId: string | undefined): GameDisplayData {
  const players = Object.values(game.colourUsers ?? {})
    .filter(u => u !== null)
    .map(u => u!)
  
  const playerIds = players.map(p => p.id)
  const joinedCount = players.length
  const maxPlayers = game.numberOfPlayers ?? 0
  const isUserInGame = userId ? playerIds.includes(userId) : false
  const isFull = joinedCount >= maxPlayers
  const isJoinable = game.status === 'LOBBY' && !isFull && !isUserInGame
  
  // Create a comma-separated list of player nicknames
  const playerNames = players.length > 0 
    ? players.map(p => p.nickName).join(', ')
    : 'No players yet'
  
  let actionButton: 'join' | 'open' | 'view' | 'none' = 'none'
  if (isUserInGame) {
    actionButton = game.status === 'FINISHED' ? 'view' : 'open'
  } else if (isJoinable) {
    actionButton = 'join'
  }
  
  return {
    id: game.id,
    name: game.name || 'Unnamed Game',
    status: game.status || 'UNKNOWN',
    playerCount: `${joinedCount}/${maxPlayers}`,
    playerNames,
    isJoinable,
    isUserInGame,
    actionButton
  }
}

// Memoized game row component for efficient re-renders
const GameRow = memo(({ 
  game, 
  isRecentlyUpdated,
  onJoinGame 
}: { 
  game: GameDisplayData
  isRecentlyUpdated: boolean
  onJoinGame?: (gameId: string) => void 
}) => {
  const [isHighlighted, setIsHighlighted] = useState(false)

  // Trigger highlight animation when game is recently updated
  useEffect(() => {
    if (isRecentlyUpdated) {
      setIsHighlighted(true)
      const timer = setTimeout(() => {
        setIsHighlighted(false)
      }, 1200) // Quick pling effect - 1.2 seconds
      return () => clearTimeout(timer)
    }
  }, [isRecentlyUpdated])

  return (
    <tr 
      key={game.id}
      className={isHighlighted ? styles.recentlyUpdated : ''}
    >
      <td>{game.name}</td>
      <td>
        <span className={`${styles.statusBadge} ${styles[`status${game.status}`]}`}>
          {game.status}
        </span>
      </td>
      <td>{game.playerCount}</td>
      <td className={styles.playersColumn}>
        <span className={styles.playerNames}>{game.playerNames}</span>
      </td>
      <td className={styles.actionCell}>
        {game.actionButton === 'join' && onJoinGame && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onJoinGame(game.id)}
          >
            Join
          </button>
        )}
        {game.actionButton === 'open' && (
          <Link href={`/games/${game.id}`}>
            <button className="btn btn-secondary btn-sm">
              Open
            </button>
          </Link>
        )}
        {game.actionButton === 'view' && (
          <Link href={`/games/${game.id}`}>
            <button className="btn btn-secondary btn-sm">
              View
            </button>
          </Link>
        )}
      </td>
    </tr>
  )
})

GameRow.displayName = 'GameRow'

function GameList({ 
  games, 
  currentUser, 
  onJoinGame,
  recentlyUpdatedGameIds = new Set()
}: GameListProps) {
  const displayGames = games.map(game => 
    transformGameForDisplay(game, currentUser?.id)
  )

  if (games.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No games available</p>
      </div>
    )
  }

  return (
    <div className={styles.gameListContainer}>
      <table className={styles.gameTable}>
        <thead>
          <tr>
            <th>Game Name</th>
            <th>Status</th>
            <th>Players</th>
            <th className={styles.playersColumn}>Player Names</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {displayGames.map((game) => (
            <GameRow
              key={game.id}
              game={game}
              isRecentlyUpdated={recentlyUpdatedGameIds.has(game.id)}
              onJoinGame={onJoinGame}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Memoize the entire component to prevent unnecessary re-renders
export default memo(GameList)

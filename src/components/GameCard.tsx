import { useState } from 'react'
import type { GameEntry } from '../games/types'

interface GameCardProps {
  game: GameEntry
  onClick: () => void
}

export function GameCard({ game, onClick }: GameCardProps) {
  const [likes, setLikes] = useState(0)
  const [liked, setLiked] = useState(false)

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!liked) {
      setLikes((l) => l + 1)
      setLiked(true)
    } else {
      setLikes((l) => l - 1)
      setLiked(false)
    }
  }

  return (
    <div
      className="game-card"
      onClick={onClick}
      style={{ '--accent': game.meta.accent || '#6366f1' } as React.CSSProperties}
    >
      <div className="game-card-preview">
        {game.preview ? (
          <img src={game.preview} alt={game.meta.title} />
        ) : (
          <div className="game-card-placeholder">
            <span>{game.meta.title[0]}</span>
          </div>
        )}
      </div>
      <div className="game-card-info">
        <h3 className="game-card-title">{game.meta.title}</h3>
        <p className="game-card-author">{game.meta.author}</p>
        <p className="game-card-desc">{game.meta.description}</p>
        <button
          className={`game-card-like ${liked ? 'liked' : ''}`}
          onClick={handleLike}
        >
          {liked ? '❤️' : '🤍'} {likes}
        </button>
      </div>
    </div>
  )
}

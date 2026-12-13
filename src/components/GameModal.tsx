import { Suspense, lazy, useMemo } from 'react'
import type { GameEntry } from '../games/types'

interface GameModalProps {
  game: GameEntry
  state: 'normal' | 'minimized' | 'maximized'
  onClose: () => void
  onMinimize: () => void
  onMaximize: () => void
}

export function GameModal({ game, state, onClose, onMinimize, onMaximize }: GameModalProps) {
  const GameComponent = useMemo(() => lazy(game.load), [game])

  if (state === 'minimized') {
    return (
      <div className="game-modal-minimized" onClick={onMaximize}>
        <span className="game-modal-minimized-title">🎮 {game.meta.title}</span>
        <button onClick={(e) => { e.stopPropagation(); onClose() }}>✕</button>
      </div>
    )
  }

  return (
    <div className={`game-modal-overlay ${state === 'maximized' ? 'maximized' : ''}`}>
      <div className={`game-modal ${state === 'maximized' ? 'maximized' : ''}`}>
        <div className="game-modal-header">
          <span className="game-modal-title">{game.meta.title}</span>
          <div className="game-modal-controls">
            <button className="modal-btn minimize" onClick={onMinimize} title="最小化">─</button>
            <button className="modal-btn maximize" onClick={onMaximize} title="最大化">□</button>
            <button className="modal-btn close" onClick={onClose} title="关闭">✕</button>
          </div>
        </div>
        <div className="game-modal-body">
          <Suspense fallback={<div className="game-loading">加载中...</div>}>
            <GameComponent />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

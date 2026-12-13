import { useState, useEffect, useCallback } from 'react'
import { getGames } from './games/registry'
import { gameBus } from './games/events'
import type { GameEntry } from './games/types'
import { Waterfall } from './components/Waterfall'
import { GameModal } from './components/GameModal'

export default function App() {
  const [games, setGames] = useState<GameEntry[]>(getGames)
  const [activeGame, setActiveGame] = useState<GameEntry | null>(null)
  const [modalState, setModalState] = useState<'normal' | 'minimized' | 'maximized'>('normal')

  useEffect(() => {
    return gameBus.subscribe((updated) => {
      setGames([...updated])
    })
  }, [])

  const handleCardClick = useCallback((game: GameEntry) => {
    setActiveGame(game)
    setModalState('normal')
  }, [])

  const handleClose = useCallback(() => {
    setActiveGame(null)
  }, [])

  const handleMinimize = useCallback(() => {
    setModalState('minimized')
  }, [])

  const handleMaximize = useCallback(() => {
    setModalState((s) => (s === 'maximized' ? 'normal' : 'maximized'))
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">🎮 Vibe Gaming</h1>
        <p className="app-subtitle">小游戏广场 · 点击卡片即玩</p>
      </header>

      <Waterfall games={games} onCardClick={handleCardClick} />

      {activeGame && (
        <GameModal
          game={activeGame}
          state={modalState}
          onClose={handleClose}
          onMinimize={handleMinimize}
          onMaximize={handleMaximize}
        />
      )}
    </div>
  )
}

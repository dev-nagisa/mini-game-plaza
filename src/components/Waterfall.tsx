import { useState, useRef, useEffect } from 'react'
import type { GameEntry } from '../games/types'
import { GameCard } from './GameCard'

interface WaterfallProps {
  games: GameEntry[]
  onCardClick: (game: GameEntry) => void
}

/**
 * App Store 风格自适应瀑布流（2-5列）。
 * 相邻列自动滚动方向相反（奇数列向上，偶数列向下）。
 */
export function Waterfall({ games, onCardClick }: WaterfallProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [columns, setColumns] = useState(3)

  // 响应式列数
  useEffect(() => {
    function updateCols() {
      const w = window.innerWidth
      if (w < 600) setColumns(2)
      else if (w < 900) setColumns(3)
      else if (w < 1200) setColumns(4)
      else setColumns(5)
    }
    updateCols()
    window.addEventListener('resize', updateCols)
    return () => window.removeEventListener('resize', updateCols)
  }, [])

  // 将游戏分配到各列（交错分配）
  const columnData: GameEntry[][] = Array.from({ length: columns }, () => [])
  games.forEach((game, i) => {
    columnData[i % columns].push(game)
  })

  return (
    <div className="waterfall" ref={containerRef}>
      {columnData.map((col, colIdx) => (
        <WaterfallColumn
          key={colIdx}
          games={col}
          direction={colIdx % 2 === 0 ? 'up' : 'down'}
          onCardClick={onCardClick}
        />
      ))}
    </div>
  )
}

function WaterfallColumn({
  games,
  direction,
  onCardClick,
}: {
  games: GameEntry[]
  direction: 'up' | 'down'
  onCardClick: (game: GameEntry) => void
}) {
  const colRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number>(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = colRef.current
    if (!el || games.length <= 1) return

    const speed = 0.3 // px per frame
    let pos = direction === 'down' ? -(el.scrollHeight / 2) : 0

    function tick() {
      if (!el || paused) {
        animRef.current = requestAnimationFrame(tick)
        return
      }
      if (direction === 'up') {
        pos -= speed
        if (Math.abs(pos) >= el.scrollHeight / 2) pos = 0
      } else {
        pos += speed
        if (pos >= 0) pos = -(el.scrollHeight / 2)
      }
      el.style.transform = `translateY(${pos}px)`
      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [games, direction, paused])

  // 双倍内容实现无缝循环
  const doubled = [...games, ...games]

  return (
    <div
      className="waterfall-column"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="waterfall-column-inner" ref={colRef}>
        {doubled.map((game, i) => (
          <GameCard key={`${game.meta.id}-${i}`} game={game} onClick={() => onCardClick(game)} />
        ))}
      </div>
    </div>
  )
}

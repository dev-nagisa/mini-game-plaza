import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import type { GameEntry } from '../games/types'
import { GameCard } from './GameCard'

interface WaterfallProps {
  games: GameEntry[]
  onCardClick: (game: GameEntry) => void
}

/**
 * App Store 风格自适应瀑布流。
 * 相邻列自动滚动方向相反（奇数列向上，偶数列向下）。
 */
export function Waterfall({ games, onCardClick }: WaterfallProps) {
  const [responsiveCols, setResponsiveCols] = useState(3)

  // 响应式列数
  useEffect(() => {
    function updateCols() {
      const w = window.innerWidth
      if (w < 600) setResponsiveCols(2)
      else if (w < 900) setResponsiveCols(3)
      else if (w < 1200) setResponsiveCols(4)
      else setResponsiveCols(5)
    }
    updateCols()
    window.addEventListener('resize', updateCols)
    return () => window.removeEventListener('resize', updateCols)
  }, [])

  // 每列都铺全部游戏，只是起点不同：游戏数少于列数时，
  // 交错分配会让同一张卡在一列里重复出现，看着像渲染出错
  const columnData: GameEntry[][] = Array.from({ length: responsiveCols }, (_, colIdx) =>
    games.length === 0
      ? []
      : games.map((_, i) => games[(i + colIdx) % games.length])
  )

  return (
    <div className="waterfall">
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

const SPEED = 0.3 // px per frame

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
  const [copies, setCopies] = useState(2)
  const [blockHeight, setBlockHeight] = useState(0)

  /**
   * 先按两份渲染，量出一份内容的高度，据此决定要铺几份。
   * 一份内容比可视区矮时，滚动会把整列拽出视野，所以至少要铺到
   * 可视区高度 + 一整份，回绕的瞬间才不会露出空白。
   */
  useLayoutEffect(() => {
    const el = colRef.current
    if (!el || games.length === 0) return
    const first = el.children[0] as HTMLElement | undefined
    const nextBlock = el.children[games.length] as HTMLElement | undefined
    if (!first || !nextBlock) return

    const one = nextBlock.offsetTop - first.offsetTop
    if (one <= 0) return

    const viewport = el.parentElement?.clientHeight ?? 0
    setBlockHeight(one)
    setCopies(Math.max(2, Math.ceil(viewport / one) + 1))
  }, [games])

  useEffect(() => {
    const el = colRef.current
    if (!el || blockHeight <= 0) return

    let pos = direction === 'down' ? -blockHeight : 0

    function tick() {
      if (!el) return
      if (!paused) {
        if (direction === 'up') {
          pos -= SPEED
          if (pos <= -blockHeight) pos += blockHeight
        } else {
          pos += SPEED
          if (pos >= 0) pos -= blockHeight
        }
        el.style.transform = `translateY(${pos}px)`
      }
      animRef.current = requestAnimationFrame(tick)
    }

    el.style.transform = `translateY(${pos}px)`
    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [blockHeight, direction, paused])

  const items: { game: GameEntry; key: string }[] = []
  for (let copy = 0; copy < copies; copy++) {
    for (const game of games) {
      items.push({ game, key: `${game.meta.id}-${copy}` })
    }
  }

  return (
    <div
      className="waterfall-column"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="waterfall-column-inner" ref={colRef}>
        {items.map(({ game, key }) => (
          <GameCard key={key} game={game} onClick={() => onCardClick(game)} />
        ))}
      </div>
    </div>
  )
}

import { useState, useCallback } from 'react'

const ROWS = 10
const COLS = 10
const MINES = 15

type CellState = {
  mine: boolean
  revealed: boolean
  flagged: boolean
  adjacent: number
}

function createGrid(): CellState[][] {
  const grid: CellState[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ mine: false, revealed: false, flagged: false, adjacent: 0 }))
  )
  let placed = 0
  while (placed < MINES) {
    const r = Math.floor(Math.random() * ROWS)
    const c = Math.floor(Math.random() * COLS)
    if (!grid[r][c].mine) { grid[r][c].mine = true; placed++ }
  }
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (!grid[r][c].mine) {
        let count = 0
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc].mine) count++
          }
        grid[r][c].adjacent = count
      }
  return grid
}

function reveal(grid: CellState[][], r: number, c: number) {
  if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return
  if (grid[r][c].revealed || grid[r][c].flagged) return
  grid[r][c].revealed = true
  if (grid[r][c].adjacent === 0 && !grid[r][c].mine) {
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) reveal(grid, r + dr, c + dc)
  }
}

export default function Minesweeper() {
  const [grid, setGrid] = useState<CellState[][]>(createGrid)
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)

  const checkWin = useCallback((g: CellState[][]) => {
    const allRevealed = g.flat().filter((c) => !c.mine).every((c) => c.revealed)
    if (allRevealed) setWon(true)
  }, [])

  const handleClick = (r: number, c: number) => {
    if (gameOver || won) return
    const g = grid.map((row) => row.map((cell) => ({ ...cell })))
    if (g[r][c].flagged) return
    if (g[r][c].mine) { g[r][c].revealed = true; setGrid(g); setGameOver(true); return }
    reveal(g, r, c)
    setGrid(g)
    checkWin(g)
  }

  const handleRight = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault()
    if (gameOver || won || grid[r][c].revealed) return
    const g = grid.map((row) => row.map((cell) => ({ ...cell })))
    g[r][c].flagged = !g[r][c].flagged
    setGrid(g)
  }

  const reset = () => { setGrid(createGrid()); setGameOver(false); setWon(false) }

  const CELL_SIZE = 32
  const numColors = ['', '#3b82f6', '#22c55e', '#ef4444', '#7c3aed', '#f59e0b', '#06b6d4', '#000', '#888']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, height: '100%' }}>
      <div style={{ display: 'flex', gap: 16, marginBottom: 12, alignItems: 'center' }}>
        <span style={{ fontWeight: 700 }}>{gameOver ? '💥 踩雷了！' : won ? '🎉 胜利！' : `💣 ${MINES} 颗雷`}</span>
        <button onClick={reset} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: '#3b82f6', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>重新开始</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)`, gap: 1, background: '#333', padding: 1, borderRadius: 4 }}>
        {grid.flat().map((cell, i) => {
          const r = Math.floor(i / COLS), c = i % COLS
          let content = ''
          let bg = '#2a2a3a'
          if (cell.revealed) {
            bg = cell.mine ? '#7f1d1d' : '#1e1e2e'
            content = cell.mine ? '💣' : cell.adjacent > 0 ? String(cell.adjacent) : ''
          } else if (cell.flagged) {
            content = '🚩'
          }
          return (
            <div key={i} onClick={() => handleClick(r, c)} onContextMenu={(e) => handleRight(e, r, c)}
              style={{ width: CELL_SIZE, height: CELL_SIZE, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: numColors[cell.adjacent] || '#fff', userSelect: 'none' }}>
              {content}
            </div>
          )
        })}
      </div>
      <p style={{ marginTop: 12, color: '#888', fontSize: '0.85rem' }}>左键揭开，右键标旗</p>
    </div>
  )
}

import { useState } from 'react'

type Board = number[][]

function createBoard(): Board {
  const b: Board = Array.from({ length: 4 }, () => Array(4).fill(0))
  addRandom(b)
  addRandom(b)
  return b
}

function addRandom(board: Board) {
  const empty: [number, number][] = []
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      if (board[r][c] === 0) empty.push([r, c])
  if (empty.length === 0) return
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  board[r][c] = Math.random() < 0.9 ? 2 : 4
}

function rotate(board: Board): Board {
  const n = board.length
  return board[0].map((_, i) => board.map((row) => row[i]).reverse())
}

function slideLeft(board: Board): { board: Board; score: number } {
  let score = 0
  const newBoard = board.map((row) => {
    const filtered = row.filter((v) => v !== 0)
    const merged: number[] = []
    for (let i = 0; i < filtered.length; i++) {
      if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
        merged.push(filtered[i] * 2)
        score += filtered[i] * 2
        i++
      } else {
        merged.push(filtered[i])
      }
    }
    while (merged.length < 4) merged.push(0)
    return merged
  })
  return { board: newBoard, score }
}

function move(board: Board, dir: 'left' | 'right' | 'up' | 'down'): { board: Board; score: number } {
  let b = board.map((r) => [...r])
  let rotations = 0
  if (dir === 'up') rotations = 1
  else if (dir === 'right') rotations = 2
  else if (dir === 'down') rotations = 3

  for (let i = 0; i < rotations; i++) b = rotate(b)
  const result = slideLeft(b)
  b = result.board
  for (let i = 0; i < (4 - rotations) % 4; i++) b = rotate(b)
  return { board: b, score: result.score }
}

function isGameOver(board: Board): boolean {
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return false
      if (c + 1 < 4 && board[r][c] === board[r][c + 1]) return false
      if (r + 1 < 4 && board[r][c] === board[r + 1][c]) return false
    }
  return true
}

const TILE_COLORS: Record<number, string> = {
  2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563',
  32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61',
  512: '#edc850', 1024: '#edc53f', 2048: '#edc22e',
}

export default function Game2048() {
  const [board, setBoard] = useState<Board>(createBoard)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)

  const handleKey = (e: React.KeyboardEvent) => {
    if (gameOver) return
    const dirMap: Record<string, 'left' | 'right' | 'up' | 'down'> = {
      ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    }
    const dir = dirMap[e.key]
    if (!dir) return
    e.preventDefault()

    const prev = JSON.stringify(board)
    const result = move(board, dir)
    if (JSON.stringify(result.board) === prev) return

    addRandom(result.board)
    setBoard(result.board)
    setScore((s) => s + result.score)
    if (isGameOver(result.board)) setGameOver(true)
  }

  const reset = () => {
    setBoard(createBoard())
    setScore(0)
    setGameOver(false)
  }

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, outline: 'none', height: '100%' }}
      tabIndex={0}
      onKeyDown={handleKey}
    >
      <div style={{ display: 'flex', gap: 20, marginBottom: 16, alignItems: 'center' }}>
        <span style={{ fontSize: '1.5rem', fontWeight: 700 }}>Score: {score}</span>
        <button onClick={reset} style={{ padding: '6px 16px', borderRadius: 8, border: 'none', background: '#f59e0b', color: '#000', fontWeight: 600, cursor: 'pointer' }}>
          新游戏
        </button>
      </div>
      {gameOver && <div style={{ color: '#f87171', fontWeight: 700, marginBottom: 8 }}>Game Over!</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 72px)', gap: 8, background: '#bbada0', padding: 8, borderRadius: 8 }}>
        {board.flat().map((val, i) => (
          <div key={i} style={{
            width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 6, fontWeight: 700, fontSize: val >= 1024 ? '1rem' : '1.4rem',
            background: val === 0 ? '#cdc1b4' : (TILE_COLORS[val] || '#3c3a32'),
            color: val <= 4 ? '#776e65' : '#f9f6f2',
          }}>
            {val > 0 ? val : ''}
          </div>
        ))}
      </div>
      <p style={{ marginTop: 16, color: '#888', fontSize: '0.85rem' }}>使用方向键滑动方块</p>
    </div>
  )
}

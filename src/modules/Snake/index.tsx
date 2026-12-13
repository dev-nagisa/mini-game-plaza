import { useState, useEffect, useCallback, useRef } from 'react'

type Point = { x: number; y: number }
type Direction = 'up' | 'down' | 'left' | 'right'

const GRID = 20
const CELL = 20

function randomFood(snake: Point[]): Point {
  let p: Point
  do {
    p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }
  } while (snake.some((s) => s.x === p.x && s.y === p.y))
  return p
}

export default function Snake() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }])
  const [food, setFood] = useState<Point>({ x: 5, y: 5 })
  const [dir, setDir] = useState<Direction>('right')
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [running, setRunning] = useState(true)
  const dirRef = useRef(dir)

  useEffect(() => { dirRef.current = dir }, [dir])

  const reset = useCallback(() => {
    const s = [{ x: 10, y: 10 }]
    setSnake(s)
    setFood(randomFood(s))
    setDir('right')
    setScore(0)
    setGameOver(false)
    setRunning(true)
  }, [])

  useEffect(() => {
    if (!running || gameOver) return
    const interval = setInterval(() => {
      setSnake((prev) => {
        const head = { ...prev[0] }
        switch (dirRef.current) {
          case 'up': head.y--; break
          case 'down': head.y++; break
          case 'left': head.x--; break
          case 'right': head.x++; break
        }
        if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
          setGameOver(true); setRunning(false); return prev
        }
        if (prev.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true); setRunning(false); return prev
        }
        const newSnake = [head, ...prev]
        if (head.x === food.x && head.y === food.y) {
          setScore((s) => s + 10)
          setFood(randomFood(newSnake))
        } else {
          newSnake.pop()
        }
        return newSnake
      })
    }, 120)
    return () => clearInterval(interval)
  }, [running, gameOver, food])

  const handleKey = (e: React.KeyboardEvent) => {
    const map: Record<string, Direction> = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    }
    const d = map[e.key]
    if (!d) return
    e.preventDefault()
    const opposite: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' }
    if (opposite[d] !== dirRef.current) setDir(d)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, outline: 'none', height: '100%' }} tabIndex={0} onKeyDown={handleKey}>
      <div style={{ display: 'flex', gap: 20, marginBottom: 12, alignItems: 'center' }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>得分: {score}</span>
        <button onClick={reset} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: '#34d399', color: '#000', fontWeight: 600, cursor: 'pointer' }}>重新开始</button>
      </div>
      {gameOver && <div style={{ color: '#f87171', fontWeight: 700, marginBottom: 8 }}>Game Over!</div>}
      <div style={{ position: 'relative', width: GRID * CELL, height: GRID * CELL, background: '#1a1a2e', borderRadius: 8, border: '2px solid #333' }}>
        {snake.map((s, i) => (
          <div key={i} style={{ position: 'absolute', left: s.x * CELL, top: s.y * CELL, width: CELL - 1, height: CELL - 1, background: i === 0 ? '#34d399' : '#6ee7b7', borderRadius: 3 }} />
        ))}
        <div style={{ position: 'absolute', left: food.x * CELL, top: food.y * CELL, width: CELL - 1, height: CELL - 1, background: '#f87171', borderRadius: '50%' }} />
      </div>
      <p style={{ marginTop: 12, color: '#888', fontSize: '0.85rem' }}>方向键控制移动</p>
    </div>
  )
}

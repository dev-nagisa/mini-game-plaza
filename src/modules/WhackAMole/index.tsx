import { useState, useEffect, useRef, useCallback } from 'react'

const HOLES = 9
const GAME_TIME = 30

export default function WhackAMole() {
  const [active, setActive] = useState<number>(-1)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_TIME)
  const [playing, setPlaying] = useState(false)
  const timerRef = useRef<number>(0)
  const moleRef = useRef<number>(0)

  const start = useCallback(() => {
    setScore(0)
    setTimeLeft(GAME_TIME)
    setPlaying(true)
    setActive(-1)
  }, [])

  useEffect(() => {
    if (!playing) return
    timerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPlaying(false)
          setActive(-1)
          clearInterval(timerRef.current)
          clearInterval(moleRef.current)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [playing])

  useEffect(() => {
    if (!playing) return
    moleRef.current = window.setInterval(() => {
      setActive(Math.floor(Math.random() * HOLES))
    }, 800)
    return () => clearInterval(moleRef.current)
  }, [playing])

  const whack = (i: number) => {
    if (i === active) {
      setScore((s) => s + 1)
      setActive(-1)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, height: '100%' }}>
      <div style={{ display: 'flex', gap: 20, marginBottom: 16, alignItems: 'center' }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>🔨 得分: {score}</span>
        <span style={{ fontSize: '1rem', color: timeLeft <= 5 ? '#f87171' : '#888' }}>⏱ {timeLeft}s</span>
        {!playing && (
          <button onClick={start} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: '#a855f7', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
            {timeLeft === 0 ? '再来一局' : '开始游戏'}
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 80px)', gap: 12 }}>
        {Array.from({ length: HOLES }).map((_, i) => (
          <div
            key={i}
            onClick={() => whack(i)}
            style={{
              width: 80, height: 80, borderRadius: '50%',
              background: i === active ? '#a855f7' : '#2a2a3a',
              border: '3px solid #444',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: playing ? 'crosshair' : 'default',
              fontSize: '2rem',
              transition: 'background 0.1s',
              userSelect: 'none',
            }}
          >
            {i === active ? '🐹' : '🕳️'}
          </div>
        ))}
      </div>
      {!playing && timeLeft === 0 && (
        <p style={{ marginTop: 16, fontSize: '1.2rem', fontWeight: 700, color: '#a855f7' }}>
          最终得分: {score} 🎉
        </p>
      )}
    </div>
  )
}

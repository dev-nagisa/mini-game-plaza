import { useState } from 'react'

const EMOJIS = ['🎮', '🎲', '🎯', '🏆', '⭐', '🔥', '💎', '🚀']

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function createCards() {
  const pairs = [...EMOJIS, ...EMOJIS]
  return shuffle(pairs).map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
}

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean }

export default function MemoryCards() {
  const [cards, setCards] = useState<Card[]>(createCards)
  const [selected, setSelected] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const won = cards.every((c) => c.matched)

  const handleClick = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return
    const newCards = cards.map((c, i) => i === idx ? { ...c, flipped: true } : c)
    const newSelected = [...selected, idx]
    setCards(newCards)
    setSelected(newSelected)

    if (newSelected.length === 2) {
      setMoves((m) => m + 1)
      setLocked(true)
      const [a, b] = newSelected
      if (newCards[a].emoji === newCards[b].emoji) {
        setCards(newCards.map((c, i) => (i === a || i === b) ? { ...c, matched: true } : c))
        setSelected([])
        setLocked(false)
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b) ? { ...c, flipped: false } : c))
          setSelected([])
          setLocked(false)
        }, 800)
      }
    }
  }

  const reset = () => { setCards(createCards()); setSelected([]); setMoves(0); setLocked(false) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 20, height: '100%' }}>
      <div style={{ display: 'flex', gap: 16, marginBottom: 16, alignItems: 'center' }}>
        <span style={{ fontWeight: 700 }}>步数: {moves}</span>
        <button onClick={reset} style={{ padding: '6px 14px', borderRadius: 8, border: 'none', background: '#ec4899', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>重新开始</button>
      </div>
      {won && <p style={{ color: '#ec4899', fontWeight: 700, marginBottom: 12 }}>🎉 恭喜通关！用了 {moves} 步</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 64px)', gap: 8 }}>
        {cards.map((card, i) => (
          <div key={card.id} onClick={() => handleClick(i)} style={{
            width: 64, height: 64, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.8rem', cursor: 'pointer', userSelect: 'none',
            background: card.matched ? 'rgba(236,72,153,0.2)' : card.flipped ? '#2a2a4a' : '#3a3a5a',
            border: card.matched ? '2px solid #ec4899' : '2px solid #555',
            transition: 'all 0.2s',
          }}>
            {(card.flipped || card.matched) ? card.emoji : '❓'}
          </div>
        ))}
      </div>
    </div>
  )
}

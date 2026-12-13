import type { GameEntry } from './types'

type Listener = (games: GameEntry[]) => void

const listeners = new Set<Listener>()

/**
 * 游戏注册表事件总线。
 * 独立成模块且不引用任何 glob，保证 HMR 期间永远是单例，
 * 旧的 registry 模块实例与新的实例共享同一份订阅者列表。
 */
export const gameBus = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  emit(games: GameEntry[]) {
    listeners.forEach((l) => l(games))
  },
}

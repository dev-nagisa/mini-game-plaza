import type { ComponentType } from 'react'

/** 每个游戏模块在 game.json 中声明的元数据 */
export interface GameMeta {
  /** 全局唯一 id，建议 kebab-case，与文件夹名对应 */
  id: string
  /** 游戏标题 */
  title: string
  /** 作者名 */
  author: string
  /** 一句话简介 */
  description: string
  /** 主题色（卡片点缀色），如 #34d399 */
  accent?: string
  /** 上架日期 YYYY-MM-DD，用于排序（新的在前） */
  addedAt?: string
  /** 标签 */
  tags?: string[]
}

export interface GameEntry {
  meta: GameMeta
  /** 预览图 URL（构建期由 Vite 处理） */
  preview?: string
  /** 懒加载游戏组件 */
  load: () => Promise<{ default: ComponentType }>
}

import type { GameEntry, GameMeta } from './types'
import { gameBus } from './events'

/**
 * 使用 Vite 的 import.meta.glob 动态发现 /src/modules/ 下的游戏模块。
 * 每个模块拆成两个文件：meta.ts 导出 meta: GameMeta，index.tsx 默认导出组件。
 * 可选 preview 图片（同目录 preview.{png,jpg,...}）。
 *
 * meta.ts 用 eager 引入（卡片渲染需要同步拿到标题等信息），
 * index.tsx 保持非 eager，游戏代码才会被切成独立 chunk 按需加载。
 */

const metaModules = import.meta.glob<GameMeta>(
  '/src/modules/*/meta.ts',
  { eager: true, import: 'meta' }
)

const previewModules = import.meta.glob<string>(
  '/src/modules/*/preview.{png,jpg,jpeg,webp,svg}',
  { eager: true, import: 'default', query: '?url' }
)

const componentModules = import.meta.glob<{ default: React.ComponentType }>(
  '/src/modules/*/index.tsx'
)

function buildRegistry(): GameEntry[] {
  const entries: GameEntry[] = []

  for (const [path, meta] of Object.entries(metaModules)) {
    if (!meta || !meta.id) continue

    // 查找预览图：先查 preview.{png,jpg,...}
    const dir = path.replace(/\/meta\.ts$/, '')
    const previewKey = Object.keys(previewModules).find((k) => k.startsWith(dir + '/preview.'))
    const preview = previewKey ? (previewModules[previewKey] as any) : undefined

    const componentKey = dir + '/index.tsx'
    const load = componentModules[componentKey]
    // meta.ts 与 index.tsx 不成对时跳过，避免卡片点开才报错
    if (!load) continue

    entries.push({
      meta,
      preview,
      load,
    })
  }

  // 按 addedAt 降序排列（新的在前）
  entries.sort((a, b) => {
    const da = a.meta.addedAt ?? '1970-01-01'
    const db = b.meta.addedAt ?? '1970-01-01'
    return db.localeCompare(da)
  })

  return entries
}

let currentGames = buildRegistry()

export function getGames(): GameEntry[] {
  return currentGames
}

// HMR：当 modules 文件夹变化时重新构建注册表并通知订阅者
if (import.meta.hot) {
  import.meta.hot.accept(() => {
    currentGames = buildRegistry()
    gameBus.emit(currentGames)
  })
}

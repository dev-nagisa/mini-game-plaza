# 新增一个小游戏

往 `src/modules/` 丢一个文件夹，首页瀑布流就会自动出现这张卡片——不需要注册、不需要改注册表、不需要重启 dev server。

## 目录结构

```
src/modules/YourGameName/
├── meta.ts          # 必须：卡片元数据（首页同步读取）
├── index.tsx        # 必须：游戏组件（按需加载）
├── preview.png      # 可选：卡片预览图，建议 4:3
└── ...              # 其他资源只放本文件夹
```

## meta.ts

```ts
import type { GameMeta } from '../../games/types'

export const meta: GameMeta = {
  id: 'your-game-id',       // 全局唯一，kebab-case
  title: '游戏标题',
  author: '作者名',
  description: '一句话简介',
  accent: '#6366f1',        // 可选：卡片主题色
  addedAt: '2026-08-10',    // 可选：上架日期，越新越靠前
  tags: ['益智', '经典'],    // 可选
}
```

## index.tsx

```tsx
export default function YourGame() {
  return (
    <div style={{ padding: 20, height: '100%' }}>
      <h2>Hello Game!</h2>
    </div>
  )
}
```

## 约束

| 项目 | 要求 |
|------|------|
| 入口文件 | `src/modules/<Name>/index.tsx`，默认导出组件 |
| 元数据 | `src/modules/<Name>/meta.ts`，具名导出 `meta` |
| 依赖 | 只用项目已有依赖（react / react-dom） |
| 样式 | 组件内 inline style 或同目录 css |
| 尺寸 | 要适配弹窗与全屏，建议 `height: 100%` |
| 资源 | 不跨模块引用，全部留在本文件夹 |

## 为什么 meta 要单独一个文件

`registry.ts` 用两个 `import.meta.glob` 分工：

- `*/meta.ts` —— eager 同步引入，首页渲染卡片要立刻拿到标题、描述、主题色
- `*/index.tsx` —— 非 eager，游戏代码因此被切成独立 chunk，点开才下载

把 `meta` 写在 `index.tsx` 里会让 eager 引入顺带把整份游戏代码拉进首屏 bundle，懒加载失效。

## 类型定义

```ts
interface GameMeta {
  id: string
  title: string
  author: string
  description: string
  accent?: string
  addedAt?: string
  tags?: string[]
}
```

## 交给 AI Agent 的 prompt

```
请在 src/modules/ 下开发一个新小游戏。先问我：
1. 游戏名称？
2. 一句话描述？
3. 主题色？（可选，如 #34d399）

要求：
- meta.ts 里 export const meta: GameMeta（含 id / title / author / description）
- index.tsx 里 export default 一个 React 组件
- 样式用 inline style，组件要适配弹窗容器（height: 100%）
- 只用 react / react-dom，不引入额外依赖
- 参考已有实现：src/modules/Game2048/
```

## 目录结构

```
src/
├── main.tsx
├── App.tsx
├── games/
│   ├── types.ts      # GameMeta / GameEntry
│   ├── events.ts     # HMR 事件总线
│   └── registry.ts   # glob 自动发现
├── components/
│   ├── Waterfall.tsx # 瀑布流
│   ├── GameCard.tsx  # 卡片
│   └── GameModal.tsx # 弹窗（最小化 / 最大化 / 关闭）
├── styles/index.css
└── modules/
```

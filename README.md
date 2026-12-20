# Mini Game Plaza

A pluggable mini-game plaza. Drop a folder into `src/modules/` and it shows up on the wall — no registration, no registry edit, no dev-server restart.

Built with React 19 + Vite + TypeScript. Everything is client-side, no backend.

## What's included

| Game | What it is |
|------|------------|
| 2048 | Classic number-merging puzzle |
| Minesweeper | 10×10 grid, 15 mines, flag to win |
| Whack-a-Mole | 30-second reaction game over 9 holes |
| Memory Cards | Flip-and-match with 8 emoji pairs |
| Snake | Arrow-key snake on a 20×20 grid |

## How it works

- `src/games/registry.ts` discovers modules with two `import.meta.glob` calls
- `src/modules/*/meta.ts` is loaded eagerly — cards need title, description and accent color immediately
- `src/modules/*/index.tsx` stays lazy — each game is its own chunk, downloaded on click
- `src/components/Waterfall.tsx` lays cards into 2–5 responsive columns, alternating scroll direction. Every column carries the full game list at a different offset, and the column measures itself to decide how many copies it needs, so a short list never leaves a gap mid-scroll
- Adding or editing a module triggers an HMR rebuild of the registry via a small event bus, so the wall updates without a refresh

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production bundle into dist/
npm run preview  # serve the built bundle
```

## Adding a game

See [docs/adding-a-game.md](docs/adding-a-game.md). Short version: create `src/modules/YourGame/` with `meta.ts` and `index.tsx`, and the card appears by itself.

## Layout

```
src/
├── games/        registry, event bus, types
├── components/   waterfall wall, card, modal
├── modules/      one folder per game
└── styles/
docs/             contribution guide
```

## License

MITNC-1.0. See [LICENSE](LICENSE).

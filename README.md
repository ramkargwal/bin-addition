# Bin Addition

A clean, colorful, mobile- and desktop-friendly binary addition trainer built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Multi-number binary addition**: Choose to add **2, 3, 4, or 5** random 3-bit or 4-bit binary numbers in a single problem, with automatic duplicate-problem avoidance.
- **Right-to-left (LSB-first) entry**: Each typed bit enters from the rightmost `1s` place and shifts leftward, matching standard column-by-column addition.
- **Pixel-aligned columns & active-column lane**: Operands, result row, place-value ruler (`1, 2, 4, 8, 16…`), and optional carry notes stay strictly aligned with a soft vertical lane highlighting the active column.
- **Collapsible carry scratchpad**: Toggle **Carry** to jot down per-column carry notes using circular amber badges (`1`–`N`) with a one-tap clear button (`×`).
- **Instant feedback & mistake pinpointing**:
  - Correct answers trigger a celebratory confetti burst, staggered green tile wave, streak bounce, and base-10 confirmation beside every row.
  - Wrong answers shake the mismatched tiles and display subtle red indicator dots under the exact columns that differ.
  - An on-demand **Steps** dialog shows the complete right-to-left column sum and carry breakdown after an incorrect attempt.
- **Built-in keypad & keyboard shortcuts**: Large tactile `0`, `1`, `⌫`, `Check` / `Next`, and `New` buttons plus desktop shortcuts (`0`, `1`, `Backspace`, `Enter`, `N`, and `Esc` to close the steps dialog).
- **Web Audio sound effects**: Synthesized tones for bit entry, backspace, carries, new problems, correct answers, and mistakes, with a header mute toggle.
- **Persistent local progress**: Automatically saves your `streak`, `bestStreak`, `solved` count, preferred operand count, and sound setting in `localStorage`.
- **Responsive & accessible**: Adapts smoothly from narrow mobile screens to desktop, supports keyboard navigation and visible focus outlines, and respects `prefers-reduced-motion`.

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev
```

## Production Build & Type Check

```bash
npm run lint
npm run build
npm run preview
```

## GitHub Pages Deployment

This project is pre-configured for GitHub Pages:

- `vite.config.ts` sets `base: './'` so built asset paths resolve correctly under any repository subpath.
- `.github/workflows/deploy.yml` installs dependencies with `npm install --legacy-peer-deps` (no npm cache lockfile requirement), builds `./dist`, and deploys via `actions/deploy-pages@v4`.

To enable deployment in your GitHub repository:

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to the `main` branch (or trigger the workflow manually from the **Actions** tab).

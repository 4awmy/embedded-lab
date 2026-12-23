# EmbeddedLab — Deployment & Offline Operation Guide

## 1. Local Development
```powershell
cd embedded-lab
npm install
npm run dev
```
Opens at `http://localhost:5173/`.

## 2. Production Build & Offline Presentation Server
> **Important**: Do not open `dist/index.html` directly via `file://`, because ES modules and service workers require an HTTP origin. Always serve `dist/` with a local static server.

```powershell
cd embedded-lab
npm run build
npm run preview
```
Opens at `http://localhost:4173/`. All JS, CSS, SVG diagrams, and fonts (system UI + monospace stack) are bundled locally with **zero external runtime requests**.

### Offline PWA Verification
1. Start `npm run preview` and open `http://localhost:4173/`.
2. Wait 2 seconds for `public/sw.js` to register and cache the application shell.
3. Enable **Offline** in Browser DevTools → Network (or disconnect Wi-Fi) and reload — every route (`#/lectures/1`–`#/lectures/11`, `#/labs`, `#/practice`, `#/presentation`) continues functioning offline.

## 3. Deploying to GitHub Pages
Because `vite.config.ts` sets `base: './'` and `src/main.tsx` uses `HashRouter`, the `dist/` bundle works at any repository subpath (e.g., `https://<user>.github.io/embedded-lab/`) without custom 404 redirects.

1. Create a GitHub repository named `embedded-lab`.
2. Push this directory as the repository root.
3. Enable GitHub Pages from GitHub Actions (or push `dist/` to `gh-pages`).

## 4. Deploying to Vercel
1. Import the `embedded-lab` GitHub repository in Vercel.
2. Framework Preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`

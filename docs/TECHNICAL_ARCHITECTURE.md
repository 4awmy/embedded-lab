# EmbeddedLab — Technical Architecture

## 1. System Overview

EmbeddedLab is a browser-local, offline-capable single-page educational engineering platform built with **React 19**, **TypeScript 5.8 (strict mode)**, **Vite 6**, **Tailwind CSS 4**, and **Zustand**. No backend server or paid external API is required for any core feature.

## 2. Layered Architecture

```
src/
├── simulation/          # Pure, deterministic TypeScript simulation engines (no React)
│   ├── core/            # Bit helpers, hex/bin formatters, seeded PRNG (mulberry32)
│   ├── architecture/    # Endianness, 3/5-stage pipeline, RT deadlines, DSP filter
│   ├── logic/           # 7 gates, Boolean parser, 2/3/4-var K-Map, DAG circuit eval
│   ├── gpio/            # Verified TM4C123GH6PM Port F register & pin model
│   ├── memory/          # 2^n address bus, Cortex-M4 map, APB/AHB GPIO addresses, bit ops
│   ├── adc/             # Clock tree, backwards freq planner, dual-convention ADC, Nyquist
│   ├── protocols/       # SPI Modes 0–3, I2C transactions, UART frames & IBRD/FBRD
│   ├── interrupts/      # Interrupt gate pipeline, Cortex-M NVIC nesting, polling vs IRQ
│   ├── rtos/            # SYS/BIOS fixed-priority preemptive scheduler & semaphores
│   └── fpga/            # k-LUT evaluator/identifier, D-FF timing, STA slack
├── components/          # Reusable engineering UI primitives
│   ├── layout/          # AppShell (responsive sidebar, topbar, theme toggle)
│   ├── simulation/      # SimPanel, PlaybackControls, EquationBox
│   ├── registers/       # Interactive 8/16/32-bit RegisterViewer
│   └── code/            # Step-by-step CodeWalkthrough with register/variable state
├── features/lectures/   # 11 lecture lab modules (55 interactive laboratories)
├── content/             # Verified course theory (lecturesData.ts) & 66-Q bank (questionBank.ts)
├── pages/               # Home, Lectures, Labs, Hardware, CodeLab, Practice, Projects, Presentation
├── hooks/               # Zustand persisted store (theme, progress, practice results)
└── styles/              # Light/dark engineering CSS custom properties & PCB grid
```

## 3. State Management & Persistence

- **Global learning state** (`useAppStore.ts`) persists to `localStorage` under `embeddedlab-progress-v1`: theme (`dark`/`light`), completed lectures, explored labs, bookmarks, and per-question practice history (used for weak-topic identification).
- **Simulation state** lives inside pure TypeScript functions and local React state, keeping every interactive lab deterministic, resettable, and unit-testable independently of the DOM.

## 4. Routing & Offline Compatibility

- Uses `HashRouter` (`react-router-dom`) combined with Vite `base: './'`.
- This guarantees that direct navigation to nested routes (e.g., `#/lectures/8`, `#/presentation`) works identically on GitHub Pages, Vercel, and local offline static servers (`npm run preview` or `npx serve dist`) without server-side URL rewriting.
- Zero external font or CDN dependencies; includes `public/manifest.webmanifest` and `public/sw.js` for PWA caching.

## 5. Rendering Strategy

- **SVG** for precise vector engineering visuals: Virtual Tiva C LaunchPad, Cortex-M4 block diagram, logic gates, SPI/I2C/UART waveforms, ADC oscilloscope plots, FPGA fabric grid, and Gantt timelines.
- **CSS Custom Properties** for instant dark/light engineering themes with accessible contrast and non-color-only state cues (bit values, edge markers, labels).

# Project APEX — Workspace Rules & Source of Truth

## 1. Project Overview
Project APEX is a high-density, real-time stock monitoring and hybrid AI forecasting desktop web terminal modeled after TradingView Supercharts.
- **Two Primary Views:**
  1. **Market Launchpad (`/`):** Obsidian hero with an animated "Earth-at-night" curved planetary horizon, city-lights silhouettes (US/NASDAQ, UK/LSE, India/NSE, Japan/TSE) connected by pulsing bezier data arcs, interactive Symbol Search (`⌘K`/`Ctrl+K`), quick-launch chips (`NVDA`, `AAPL`, `MSFT`, `TSLA`, `RELIANCE.NS`), scrolling ticker tape, and a 3-card `Top AI Signals` strip.
  2. **Trading Terminal (`/chart`):** Full-bleed `100vh` (zero page scroll on `1440×900`) 5-zone flat workspace: Top Toolbar (`48px`), Left Tool Rail (`48px`), Center Chart Canvas (TradingView `lightweight-charts` v5), collapsible Right Panel (`340px`: `Apex AI Insights` + `Watchlist`), and collapsible Bottom Drawer (`190px`: `Feature Inspector`, `Model Telemetry`, `Backtest Metrics`).
- **End-to-End Pipeline (Future Backend Context):**
  Twelve Data live OHLCV → Polars/Parquet feature engineering (RSI-14, MACD, EMA-20, Volatility) → PyTorch `1D-CNN` + PennyLane `6-Qubit VQC` (`lightning.gpu`) → Local 4-bit GGUF `Llama 3.2 3B` (`llama-cpp-python`) hosted on an NVIDIA RTX 3060 (6GB VRAM) via FastAPI + Cloudflare Tunnel.

## 2. Monorepo Structure & Strict Boundaries
- `design/` — **READ-ONLY** Claude Design export (`Main.dc.html`, `README.md`, `canvas.json`, `_runtime/`). Never modify files here. Discard `_runtime/` completely during migration.
- `frontend/` — Vite + React + TypeScript + Tailwind CSS v4 + `lightweight-charts` v5.
- `backend/` — FastAPI + PyTorch/PennyLane + `llama-cpp-python` (built in later phases; do not touch during frontend scaffolding).
- **Secrets & API Boundaries:** Never hardcode API keys (Twelve Data, etc.) or tunnel URLs in source files. Read backend endpoints strictly from `import.meta.env.VITE_API_BASE_URL` with graceful fallback to typed mock data when offline.

## 3. Frontend Tech Stack & Modern API Guardrails
- **Build & Styling:** Vite (`react-ts`), React 19/18, strict TypeScript, **Tailwind CSS v4** via `@tailwindcss/vite` plugin (`@import "tailwindcss";` + `@theme` block in `src/index.css`). Do NOT generate `tailwind.config.js` or PostCSS boilerplate.
- **Icons:** `lucide-react`.
- **Charting (`lightweight-charts` v5.4+):**
  - MUST use the v5 unified API: `chart.addSeries(CandlestickSeries, ...)`, `chart.addSeries(HistogramSeries, ...)`, `chart.addSeries(LineSeries, ...)`. Never use deprecated v4 methods (`addCandlestickSeries`, `addLineSeries`, etc.).
  - Enable `autoSize: true` on a container with explicit CSS height so collapsing panels resizes cleanly.
  - React Strict Mode cleanup is mandatory: always call `chart.remove()` inside `useEffect` cleanup.
  - Intraday timestamps must be Unix **seconds** (not milliseconds), strictly ascending and deduplicated.

## 4. Locked Design Tokens (Obsidian Terminal)
- **Surfaces:** Canvas `#0A0B0E` | Panels & Toolbars `#12141A` | Hover/Elevated `#1A1E29` | Panel Gaps `#050608` (`4px`) | Borders `#222631` (`1px` hairline, zero drop shadows, zero glossy SaaS cards).
- **Text:** Primary `#E2E5EC` | Secondary `#787B86`.
- **Semantic Market Colors:** Bullish/Buy `#26A69A` | Bearish/Sell `#EF5350` | Hold `#F59E0B`.
- **Apex AI / Quantum Accents:** Violet `#8B5CF6` (glows `#A78BFA`) | Electric Blue `#2962FF`.
- **Typography:** `Inter` (UI labels, `12px–13px` medium) and `JetBrains Mono` with `font-variant-numeric: tabular-nums` on **every** price, delta, percentage, indicator value, and timestamp.

## 5. Core API Contract (`frontend/src/types/apex.ts`)
All frontend components must consume these typed contracts so FastAPI Pydantic models can drop in later without UI rewrites:
- `GET /api/health` → `{ status: "online" | "offline", gpu: string, tunnel: boolean, vram_used_gb?: number, vram_total_gb?: number }`
- `POST /api/forecast` → `{ symbol, companyName, exchange, currency, interval, candles, volume, ema20, forecastSeries, signal: "BUY" | "SELL" | "HOLD", targetPrice, targetDeltaPct, confidencePct, llmBrief, features, telemetry, backtest, updatedAt }`

## 6. Verification Standards
- Every code milestone must pass `npx tsc --noEmit` and `npm run build` with zero errors.
- Always preserve the interactive states: Watchlist switching, `SymbolSearchModal` (`All` / `US Stocks` / `NSE` + `⌘K`), `ArchitectureModal`, collapsible Right Panel & Bottom Drawer, Forecast Overlay visibility toggle, and the Demo State Switcher (`Normal` / `Inference` / `Offline`).
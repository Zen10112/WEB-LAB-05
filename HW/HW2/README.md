# HW2 — Agentic WebMCP Evidence & Chat Copilot

Independent React 19 + Vite 8 dual-interface web application for UIT S3T Lab 5 Homework 2 (`HW/HW2`).

## Setup & Run
```bash
cd HW/HW2
npm install
npm run dev
```
Open the local Vite URL in a browser. Discovery files are served at `/llms.txt` and `/robots.txt`.

## Dual-Interface Demo Guide
1. **Human Interface**:
   - Filter 60fps handcam POV telemetry (`fps`, `fpsStabilityPct`, `verticalRecoilDeg`, `desyncOffsetMs`) and Sept 23, 2026 ban timeline comparisons by player (`All`, `Himass`, `TanVuu`).
   - Submit community appeals in the chat form; untrusted input is sanitized (HTML stripped) and screened for prompt-injection directives.
2. **Browser AI Agent Interface (W3C WebMCP Imperative API)**:
   - On browsers exposing `navigator.modelContext`, the app registers 3 typed tools on mount and unregisters them on unmount:
     - `queryEvidenceTelemetry` (`readOnlyHint: true`)
     - `compareBanTimeline` (`readOnlyHint: true`)
     - `draftCommunityAppeal` (`readOnlyHint: false`, Zod `.strict()` + mandatory `client.requestUserInteraction()` consent gate)
   - On browsers without `navigator.modelContext`, the header badge displays `WebMCP: unsupported` and the human interface continues working without errors.
   - Note on spec evolution: HW2 follows the Slide 27 / HW2 prompt contract (`navigator.modelContext.registerTool` + `unregisterTool()`), whereas newer W3C WebMCP drafts move toward `document.modelContext` + `AbortSignal`.

## Scripts
- `npm run dev` — start Vite dev server
- `npm test` — run Vitest test suite
- `npm run build` — build production bundle (`dist/`, including `dist/llms.txt` and `dist/robots.txt`)

## Verified Checks
- `npm test` (Vitest): **8/8 pass** (Human UI, `navigator.modelContext` absence fallback, 3 WebMCP tools + `unregisterTool()` cleanup, Approve/Cancel consent gate, Zod invalid payload rejection, prompt-injection defense, and HTML sanitization).
- `npm run build` (Vite 8): **pass**, with `dist/llms.txt` and `dist/robots.txt` emitted.
- **Pending manual checks**: live demo with an actual WebMCP-enabled browser agent runtime and manual visual/keyboard inspection.

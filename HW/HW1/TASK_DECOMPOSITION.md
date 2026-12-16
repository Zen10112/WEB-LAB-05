# HW1 Task Decomposition — #JusticeForHimassTanVuu Telemetry Reels Platform

## Scope & Boundaries
- Independent project in `HW/HW1` using npm workspaces (`frontend` + `backend`), zero dependencies on `EX/` or other folders.
- Frontend: React 19 + Vite (plain CSS, Vitest + Testing Library).
- Backend: Express 5 + Mongoose 8 connected to local MongoDB `mongodb://127.0.0.1:27017/lab05_hw1`.
- Workflow per task: **Contract → Fail Test → Implement → Refactor**.

## Core Technical Contracts
- **Models (Mongoose 8)**:
  - `EvidenceReel`: `title`, `videoUrl`, `playerTag` (`Himass` | `TanVuu`), `tournamentStage`, `fps` (default 60), `verticalRecoilDeg`, `syncOffsetMs`, `endorsements` (`Number`, default `0`, min `0`), `banTimelineNote` (Sept 23, 2026 case metadata), `{ timestamps: true }`, index `{ createdAt: -1, endorsements: -1 }`.
  - `AppealSignature`: `{ reelId, voterHash }` with compound unique index `{ reelId: 1, voterHash: 1 }`.
- **API (Express 5)**:
  - `GET /api/v2/reels`: returns evidence reels with telemetry metadata and numeric `endorsements`.
  - `PATCH /api/v2/reels/:id/endorse`: records `AppealSignature` + atomically increments `endorsements` via `findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`; returns `409` on duplicate signature (`E11000`), `404` if reel not found, `400` on invalid ID/input.
- **Frontend UI & A11y**:
  - `100dvh` vertical scroll-snap feed (`scroll-snap-type: y mandatory`), `IntersectionObserver` (`threshold: 0.75`), guarded `video.play().catch()`, offscreen `pause()`, `observer.disconnect()` cleanup.
  - Recoil Telemetry HUD (`fps`, `verticalRecoilDeg`, `syncOffsetMs`) + pure CSS `@keyframes marquee` (`translate3d`) with `@media (prefers-reduced-motion: reduce)`.
  - Zero-effect derived filtering (`useMemo`) across player tags (`Himass` / `TanVuu`) and tournament stages + `AbortController` for fetch cleanup.
  - WCAG 2.2 AA semantic `<button>`, `aria-pressed`, stable `_id` keys, `>= 44x44px` touch targets.

## Planned Tasks
1. **Task 0 — Project Initialization (Current)**: Independent `HW/HW1` workspaces (`frontend`, `backend`), dependencies, `.env.example` (`lab05_hw1`), and `TASK_DECOMPOSITION.md`.
2. **Task 1 — Mongoose 8 Models & Idempotent Seed**: Implement `EvidenceReel`, `AppealSignature` (compound unique index `{ reelId, voterHash }`), and idempotent seed with grounded Sept 23, 2026 ban timeline & telemetry data.
3. **Task 2 — Express 5 Reels & Idempotent Endorse API**: Implement `GET /api/v2/reels` and `PATCH /api/v2/reels/:id/endorse` with atomic `$inc`, `E11000` → `409`, `404`/`400` handling, and concurrency tests.
4. **Task 3 — Vertical Reels Feed & IntersectionObserver Lifecycle**: Build `100dvh` scroll-snap feed and `ReelCard` with guarded `play().catch()`, offscreen `pause()`, and cleanup.
5. **Task 4 — Recoil Telemetry HUD & CSS Marquee**: Add telemetry overlay (`fps`, `verticalRecoilDeg`, `syncOffsetMs`), GPU `translate3d` marquee, and `prefers-reduced-motion` support.
6. **Task 5 — Zero-Effect Derived Filtering & API Integration**: Wire `AbortController` data fetching, `useMemo` filtering by player tag & tournament stage, and idempotent endorse UI state.
7. **Task 6 — WCAG 2.2 AA Verification & Final Docs**: Verify keyboard/focus/`aria-pressed`/touch targets, build & full test suite, and finalize `README.md` and `AI_FAILURE_AUDIT.md`.

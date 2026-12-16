# HW1 — #JusticeForHimassTanVuu Telemetry Reels Platform

Independent full-stack project for UIT S3T Lab 5 Homework 1 (`HW/HW1`).

## Tech Stack
- **Frontend**: React 19 + Vite 8 + Vitest (`HW/HW1/frontend`)
- **Backend**: Express 5 + Mongoose 8 (`HW/HW1/backend`)
- **Database**: Local MongoDB (`mongodb://127.0.0.1:27017/lab05_hw1`)

## Setup
1. Ensure local MongoDB Community Server is running at `mongodb://127.0.0.1:27017`.
2. Install dependencies:
   ```bash
   cd HW/HW1
   npm install
   ```
3. Configure environment:
   - Copy `backend/.env.example` to `backend/.env` (`PORT=3001`, `MONGODB_URI=mongodb://127.0.0.1:27017/lab05_hw1`).
   - `.env` is excluded via `.gitignore`.

## Seed Database (Idempotent)
```bash
cd HW/HW1
npm run seed
```
Seeds 4 illustrative Sept 23, 2026 case-study reels (`Himass` / `TanVuu` across `Group Stage`, `Playoffs`, `Grand Finals`) using `$setOnInsert` so re-running does not duplicate or overwrite existing records.

## Run Locally
Run backend and frontend in two terminals from `HW/HW1`:
```bash
npm run dev:backend
npm run dev:frontend
```
Vite proxies `/api` requests to `http://127.0.0.1:3001`.

## API Contract
- `GET /api/v2/reels`: lists `EvidenceReel` documents sorted by `{ createdAt: -1, endorsements: -1 }` (supports optional `playerTag` and `tournamentStage` query params).
- `PATCH /api/v2/reels/:id/endorse`: records `{ reelId, voterHash }` in `AppealSignature` (compound unique index) and atomically increments `endorsements` via `findByIdAndUpdate(..., { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`. Returns `409` on duplicate signature (`E11000`), `400` on invalid input/ID, `404` if reel does not exist.

## Verified Checks
- `npm run check:backend`: pass (8 backend source files).
- `npm run test:backend`: **8/8 pass** against local MongoDB `lab05_hw1` (schema/index contract, `E11000` -> `409`, `400`/`404`, 15 concurrent identical `voterHash` -> 1x `200` + 14x `409`, 25 concurrent distinct `voterHash` -> 25x `200`).
- `npm run seed`: verified idempotent across 2 consecutive runs (`4 inserted` then `0 inserted, 4 already present`).
- `npm test` (frontend Vitest): **7/7 pass** (`IntersectionObserver` threshold `0.75`, guarded `play().catch()`, `disconnect()` cleanup, Telemetry HUD, `useMemo` zero-effect filtering, `AbortController` cancellation, `PATCH` endorse sync & `409` handling).
- `npm run build`: pass (`vite build`, 257ms).
- **Pending manual checks**: real-browser 60fps Performance profiling, physical keyboard/screen-reader walk-through, and visual mobile viewport inspection.

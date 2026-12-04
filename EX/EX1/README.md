# Lab 5 EX1 — Sprint 2

React + Vite vertical reels with Express 5, Mongoose 8, and local MongoDB. All clips and archive records are explicitly labeled demonstrations.

## Install and seed

Use Node.js 22.12+ and npm. Start MongoDB Community Server locally. Run these commands from EX/EX1.

```sh
npm ci
npm run seed
```

The database is lab05_ex1 at mongodb://127.0.0.1:27017/lab05_ex1. backend/.env.example contains PORT=3001 and MONGODB_URI. For a fresh checkout, copy it to backend/.env if environment overrides are needed. The default connection already targets this local database. Seed upserts three fixed demonstration IDs and preserves existing records and counts.

## Run

Open two terminals in EX/EX1.

```sh
npm run dev:backend
```

```sh
npm run dev:frontend
```

Open the Vite URL printed in the frontend terminal, normally http://localhost:5173. Its /api proxy targets http://127.0.0.1:3001. Both servers are needed for the integrated feed. Frontend media is bundled locally.

## Behavior

The feed loads GET /api/v2/reels. Endorse sends PATCH /api/v2/reels/:id/endorse and displays the count returned from MongoDB. Each card disables its button while its request is pending. Failed requests leave the displayed count unchanged and show an error. Reloading fetches the persisted count. Increment requests have no automatic retries.

ReelCard observes visibility at threshold 0.75, catches play rejection, pauses offscreen, and disconnects/pauses during cleanup. Scrolling uses native CSS scroll snapping. The audio-text marquee has a keyboard-accessible pause control and respects reduced motion.

The backend performs findByIdAndUpdate with $inc of 1 and options new=true and runValidators=true. Malformed IDs return 400, absent reels 404, and database failures a generic JSON 500.

## Verification

```sh
npm test
npm run test:backend
npm run build
```

Agent-run results on December 4, 2026.

- Frontend tests passed 9/9, including API loading, pending-request protection, successful count updates, and failed endorsement handling.
- Backend tests passed 13/13 against real local MongoDB.
- The concurrency test sent 50 HTTP requests simultaneously to a separate temporary record. All 50 succeeded, 0 failed, and its persisted count changed from 7 to 57. Returned counts covered 8–57 once each. The fixture was removed after completion.
- Chrome at 375 × 812 loaded database records. One real button click changed the first demo record from 0 to 1 in both GET results and the rendered UI. That persisted demonstration increment remains in lab05_ex1.
- Rapid browser scrolling through card indices 0, 2, 1, 0, 2 ended at scrollTop 1624 with video paused states [true, true, false]. Only the visible third reel was playing.
- The production build passed.

The concurrency metric uses simultaneous HTTP clients. Multiple physical users clicking at the same instant were not observed. Measured 60fps, physical devices, other browser engines, screen readers, and student manual verification remain Not Verified. Integration tests were added after implementation in this task. Earlier component/backend tasks recorded their red-test stages in AI_FAILURE_AUDIT.md.

## Media and audit

The three demo cards reuse Speed typing with dvorak by Enteryourname0000 under CC0. The local poster was extracted from that clip. Titles and archive context are illustrative. [Original media and license](https://commons.wikimedia.org/wiki/File:Speed_typing_with_dvorak.webm)

AI_FAILURE_AUDIT.md preserves actual development failures and verification evidence. TASK_DECOMPOSITION.md tracks task completion. Stop Vite before replacing dependencies with npm ci on Windows to release native module file locks.

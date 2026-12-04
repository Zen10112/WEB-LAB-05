# EX1 Task Decomposition

## Scope and execution

Exercise 1.1 builds a viewport-height vertical reels frontend. Exercise 1.2 builds an Express 5/Mongoose 8 backend with atomic endorsements. Sprint 2 connects the ReelCard UI to PATCH /api/v2/reels/:id/endorse and verifies media lifecycle and concurrent increments.

Exercises 1.1 and 1.2 are integrated for Sprint 2. The feed loads MongoDB records and Endorse displays the PATCH response count. Rapid scrolling and concurrent HTTP increments were checked with real media and MongoDB. Measured 60fps and student manual verification remain pending.

## Boundaries and technical contracts

- Work stays in EX1, with frontend and backend npm workspaces. React components use JSX. Use React state/ref/effect primitives and plain CSS.
- MongoDB is local at mongodb://127.0.0.1:27017/lab05_ex1. Database operations, fixtures, and concurrency tests must stay inside lab05_ex1. Preserve existing data.
- Express major is 5 and Mongoose major is 8. Use promise/async APIs and current connection options.
- Frontend owns reel loading, per-reel request status, and playback controls. Video element/ref lifecycle belongs to ReelCard. Derived display values stay in render.
- A reel needs a stable _id, title, videoUrl, and endorsements. Exact additional caption/audio fields will be confirmed in their feature tasks. Sample media/records must be explicitly illustrative.
- endorsements follows the slide schema `{ type: Number, default: 0, min: 0 }`. Atomic updates use findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true }).
- Mongoose update validators do not validate every update operator. Do not claim runValidators enforces the schema minimum for $inc. The contract's increment is always positive, and controlled fixture creation must start from valid numeric values. [Mongoose 8 validation documentation](https://mongoosejs.com/docs/8.x/docs/validation.html#update-validators-only-run-for-some-operations)
- The supplied PATCH route returns the updated reel, or 404 with `{ error: 'Reel not found' }` for an absent valid ID. Plan 400 for malformed IDs and centralized error handling for unexpected failures.
- GET /api/v2/reels returns a JSON array of stored reels sorted by _id, with numeric endorsements. The implemented schema also includes posterUrl, description, and label for the existing frontend. The PATCH path and atomic increment remain the later slide contract.
- No old source is present. Legacy ticker, MUI, callbacks, connection flags, and string likes are inspection criteria if old code is later supplied. Their absence is recorded honestly.

## Planned files

| Module | Contract |
| --- | --- |
| frontend/src/components/ReelsFeed.jsx | Load/pass reel data, render stable reel IDs, own the vertical scroll container. |
| frontend/src/components/ReelCard.jsx | Render video and semantic actions, observe visibility at threshold 0.75, handle play rejections, pause offscreen, and clean up observer/media. |
| frontend/src/components/AudioMarquee.jsx | Native CSS keyframes for audio text with accessible static text and reduced-motion behavior. |
| frontend/src/api/reels.js | Fetch the listing and PATCH endorsement. Surface failed HTTP responses and support request cleanup where applicable. |
| backend/src/models/Reel.js | Numeric endorsement schema and the minimal reel metadata needed by the feed. |
| backend/src/routes/reels.js | Listing and atomic endorse handlers under the agreed API paths. |
| backend/src/middleware/errorHandler.js | Consistent 400/404/500 behavior without leaking internal diagnostics to clients. |
| backend/src/seed.js | Idempotent sample records scoped to lab05_ex1. Existing unrelated records are preserved. |

Frontend components, backend Reel model, GET listing, shared database connection, and seed are implemented. The atomic route, frontend API helper, and dedicated future middleware remain planned. Basic JSON error handling is currently in app.js.

## Task 1 — Viewport and vertical snap layout

- Contract — 100dvh feed container, overflow-y scrolling, scroll-snap-type y mandatory, full-height snap items, video object-fit cover, and flexible widths.
- Fail Test — observe missing snap/layout behavior at mobile and desktop sizes.
- Implement — build ReelsFeed and static ReelCard layout using clearly marked demo data.
- Refactor/verify — remove rigid sizing, check text wrapping and horizontal overflow. Record browser sizes actually tested.

## Task 2 — IntersectionObserver media lifecycle

- Contract — observe each card with threshold 0.75. Play only at sufficient visible intersection, catch play() rejection, and pause offscreen. Disconnect the observer and pause media on unmount.
- Fail Test — use a controllable observer and media mocks to exercise entry/exit, play rejection, and cleanup.
- Implement — add refs and an effect for this external browser lifecycle. Check both isIntersecting and visibility ratio so a partially visible card cannot play below the threshold.
- Refactor/verify — handle rapid enter/leave and late play promises without background playback. Verify StrictMode cleanup and real browser behavior. Keep native pause controls usable.

## Task 3 — Native accessible controls and marquee

- Contract — semantic buttons with names, keyboard input, visible focus, and touch targets at least 44 × 44px. Use CSS keyframes for the audio text.
- Fail Test — check control activation and motion/accessibility behavior before implementation.
- Implement — native buttons and CSS marquee, with prefers-reduced-motion support and accessible text.
- Refactor/verify — check readable overlays/contrast and content wrapping. Use no react-ticker or UI framework.

## Task 4 — MongoDB connection and Reel schema

- Contract — EX1's local database, async Mongoose 8, numeric endorsements default/minimum, and stable document IDs. Startup connection infrastructure is already scaffolded.
- Fail Test — check missing schema, invalid numeric values, and creation defaults in a scoped test fixture.
- Implement — add the Reel model and connection error behavior required by the backend task.
- Refactor/verify — inspect any supplied legacy schema/options before edits. If real legacy records exist, plan a non-destructive, validated conversion before changing them. No migration runs without actual legacy data and a defined task.

## Task 5 — Demo seed and feed listing

- Contract — sufficient clearly labeled illustrative reels for scroll testing, idempotent seeding, and an agreed GET listing response.
- Fail Test — verify duplicate prevention and expected response shape.
- Implement — seed script and listing endpoint confined to lab05_ex1.
- Refactor/verify — rerun seed against dedicated fixtures, confirm stable IDs, and preserve existing data. Use actual provided or suitably licensed demonstration media when the task is assigned.

## Task 6 — Atomic endorsement endpoint

- Contract — PATCH /api/v2/reels/:id/endorse uses the exact positive $inc operation and new/runValidators options. Return the updated document. Validate ID format and handle absent records.
- Fail Test — check one increment, response count, unknown/malformed IDs, and error propagation.
- Implement — add async route and error handling. Keep the update in one database operation.
- Refactor/verify — inspect for read-modify-save races and legacy callback APIs. Test against the real local MongoDB when available and report any unverified database behavior.

## Task 7 — Frontend/backend integration

- Contract — feed loads real API records, and each endorsement action sends the PATCH request and shows the returned numeric count. Track pending/error state per reel and avoid ambiguous automatic retries of increments.
- Fail Test — verify loading/error states, correct request path/method, successful count update, and rejected requests.
- Implement — API helper and ReelCard wiring. Add a Vite API proxy during the task if needed for local same-origin requests.
- Refactor/verify — handle aborted/unmounted requests and overlapping responses safely. Confirm browser and server are connected to EX1's data.

## Task 8 — Sprint 2 stress and lifecycle verification

- Contract — rapid scrolling pauses background videos. Concurrent successful endorsement requests increase the selected counter by exactly the number of accepted requests.
- Fail Test — define reproducible scroll and concurrent-request scenarios with isolated demo records.
- Implement — complete test harnesses as needed and fix only real failures.
- Refactor/verify — record the real baseline count, number of requests, success/failure totals, final count, and delta. Use real MongoDB for atomicity evidence. Record media behavior during rapid scrolling and rejected autoplay.

## Task 9 — Performance and accessibility review

- Inspect scroll-snap and playback in a real browser. Use Performance tools to measure the 60fps target and report hardware/browser context. No 60fps claim follows from CSS declarations alone.
- Check mobile/tablet/desktop layouts, visible focus, keyboard controls, touch dimensions, captions/text, and reduced motion.
- Confirm cleanup of observers, requests, and any timers. Keep resize handling in CSS where possible.
- Distinguish automated mock results from real media, database, browser, and student manual evidence.

## Task 10 — AI Failure Audit and final documentation

- Maintain AI_FAILURE_AUDIT.md during every task with real broken snippets, root cause, impact, exact correction, and actual verification.
- Include Hallucination Tracking, Engineering Analysis, and Verified Manual Fix. Attribute agent fixes and student manual checks separately.
- Aim for about three representative failures if they occur. Record every actual failure and the real count, including zero. Exclude expected TDD failures and instructor-injected legacy bugs.
- Keep README installation/run steps, environment settings, actual test results, and pending manual checks current.
- After each assigned task, propose one atomic Conventional Commit. Commit/push only when the user requests it.

## Current checkpoint

Tasks 1–3 are complete with vertical snap layout, IntersectionObserver at 0.75, rejected-play handling, observer/media cleanup, and CSS marquee with native keyboard-operable pause/resume control and reduced-motion support.

All 7 frontend tests and build pass. Real Chrome checks confirmed muted autoplay, offscreen pause, and rapid-scroll behavior. Text enlargement exposed a layout defect in the previous task, which is recorded in the audit. Backend features, full Sprint 2 verification, measured 60fps performance, and student manual verification remain pending. Backend source is unchanged by the Exercise 1.1 completion task.

Tasks 4–5 are complete for the basic backend. Their checkpoint passed eight backend tests, syntax checks, seed CLI, and a real startup/GET check against local lab05_ex1. The collection originally had 0 records and now contains three demonstration records. The seed preserves existing data on repeated execution. EX1-AI-004 records a corrected test-harness cleanup error.

Task 6 is complete. PATCH /api/v2/reels/:id/endorse matches the slide's findByIdAndUpdate/$inc/new/runValidators contract, with 400/404/500 error checks. All 13 backend tests and syntax checks pass. The backend concurrency portion of Task 8 is verified with 50 concurrent real HTTP requests, 50 successes, 0 failures, and a MongoDB count change from 7 to 57. Temporary fixtures were removed after testing. Task 7 frontend wiring, full Sprint 2 verification, measured 60fps, and student manual checks remain pending.

Task 7 and the two Sprint 2 verification metrics are complete within the recorded scope. The feed uses GET data, Endorse sends PATCH, per-card pending protection avoids overlapping local submissions, and errors preserve the previous displayed count. Nine frontend tests pass. Integration tests were added after implementation in this task, so no new red-stage result is claimed.

Chrome verified one persisted button increment from 0 to 1 and rapid scrolling ending with only the third video playing. Fifty simultaneous HTTP requests again produced exactly 50 increments on a temporary fixture. This checks concurrent API clients. Simultaneous physical-user clicks, measured 60fps, other browsers/devices, and student manual verification remain pending. README is shortened to setup, seed, run, architecture behavior, and actual results.

# EX1 AI Failure Audit

## Final engineering review — December 4, 2026

Reviewed against commit 0dfa18b. Four actual AI-generated failures are preserved in full below. EX1-AI-003 affected production layout. EX1-AI-001 and EX1-AI-002 affected development tooling, and EX1-AI-004 affected a test harness. No additional requirement-affecting production defect was verified in this review.

### Hallucination Tracking

Original snippets and observed errors come from the development record retained during implementation. The rejected image payload itself is omitted because it is binary data encoded as source. Its actual canvas settings and tool error are preserved. Every verified failure in the available record is included. Intentional red tests, instructor examples, and external HTTP restrictions are excluded from the count.

### Engineering Analysis

Each failure identifies the affected file or command, causal assumption, technical impact, correction, and evidence. Tooling failures are labeled separately from application defects. Their production-code correction is Not Applicable where the actual fix was an operational command.

### Verified Manual Fix

**Student manual fix — Not Verified for all four failures.** No student repair or verification evidence was supplied. All recorded corrections and checks were performed by the AI agent. Detected & Fixed below means agent-corrected and agent-verified. It does not claim a student manual fix.

### Requirement review

| Requirement | Review result and evidence |
| --- | --- |
| Vertical reels | Source uses 100dvh, y mandatory scroll snapping, start snap alignment, stable reel IDs, and object-fit cover. Earlier real Chrome checks are recorded below. |
| Autoplay/pause | Observer threshold is 0.75 with isIntersecting and ratio checks. Play rejection is caught. Cleanup disconnects and pauses. Lifecycle tests include delayed promises and StrictMode replacement. |
| Native UI | CSS keyframes marquee, native named buttons, pause/resume text animation, focus rules, 44px minimum dimensions, and reduced motion are present. No ticker/UI framework is installed. |
| Schema and local database | Number/default 0/min 0 endorsements and lab05_ex1 connection reviewed. Current schema/integration tests pass. |
| Atomic update | findByIdAndUpdate uses $inc of 1 with new=true and runValidators=true, matching the slide. ID, missing-record, and database-error paths are tested. |
| Counter accuracy | This final review repeated 50 real concurrent HTTP requests on a temporary MongoDB fixture. Baseline 7, successes 50, failures 0, final 57, delta 50. Fixture cleanup is part of the test. |
| Frontend integration | GET loading, PATCH submission, pending-request protection, server-count display, and failure handling tests pass. AbortController cleanup is present. |
| Rapid scrolling | Prior real Chrome sequence 0,2,1,0,2 ended at paused states [true,true,false]. This final review reran lifecycle tests and did not create a fresh browser recording. |
| Verification limits | Measured 60fps, other browser engines, physical devices, screen readers, simultaneous physical-user clicks, and student manual verification remain Not Verified. |

The concurrency evidence uses real MongoDB. Failure-path and late-promise tests use controlled mocks. Mocks establish only the behaviors they exercise.

## Current record

Three verified AI-generated failures were observed during the layout task. One affected production CSS and two affected development tooling. All were corrected and checked by the agent. Student manual verification remains Not Verified.

The basic backend task identified one additional test-harness failure, EX1-AI-004 below. The current total is four verified AI-generated failures.

## EX1-AI-004 — Incorrect Node mock restoration method

- **Affected File** — backend/src/routes/reels.test.js, error-handler test cleanup.
- **Original AI-Generated Snippet** — `stub.restore();` after `context.mock.method(Reel, 'find', ...)`.

```js
stub.restore();
```
- **Evidence** — The first backend test run passed 7 of 8 tests and failed with `TypeError: stub.restore is not a function` at reels.test.js:63. Node API inspection reported stub.restore as undefined and stub.mock.restore as function.
- **Engineering Analysis / Root Cause** — The agent used a restoration convention from other mocking APIs. Node's mocked function exposes its restoration operation through the mock property. Cleanup failed after the route error assertions.
- **Corrected Production Code** — Not Applicable to application code. The test correction is `stub.mock.restore();`.

```js
stub.mock.restore();
```
- **Verification Method** — Rerun backend tests against local lab05_ex1 and check error-handler assertions and teardown.
- **Verification Result** — All 8 backend tests passed after correction, including the error-handler test. Seed CLI and backend syntax checks also passed. The real startup/GET check returned status 200 and three records.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

## EX1-AI-001 — Incorrect nested npm argument forwarding

- **Affected File** — Development command only. The repository's existing scripts were valid.
- **Original AI-Generated Snippet** — `npm run dev:frontend -- --host 127.0.0.1`.

```sh
npm run dev:frontend -- --host 127.0.0.1
```
- **Evidence** — Actual output included `npm warn Unknown cli config "--host"` and the nested command `vite 127.0.0.1`. The host value became a Vite root argument.
- **Engineering Analysis / Root Cause** — The agent assumed an extra argument separator would cross both nested npm run invocations. The command started Vite with the wrong root argument, invalidating that preview invocation.
- **Corrected Production Code** — Not Applicable. The agent stopped the owned process and used `npm run dev --workspace frontend -- --host 127.0.0.1` directly.

```sh
npm run dev --workspace frontend -- --host 127.0.0.1
```
- **Verification Method** — Check startup output and navigate Chrome to the printed URL.
- **Verification Result** — Vite printed `vite --host 127.0.0.1` and served the real EX1 page at http://127.0.0.1:5173/.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

## EX1-AI-002 — Poster-writing payload exceeded the tool review limit

- **Affected File** — Intended output frontend/public/media/keyboard-demo.jpg. The rejected write made no file change.
- **Original AI-Generated Snippet** — The poster-generation code used `canvas.width=960; canvas.height=540;` and `canvas.toDataURL('image/jpeg',0.85)`. The agent embedded the returned base64 in a generated Node filesystem-write tool call.

Original generation settings from the recorded command are reproduced below. These are excerpts of the actual code.

```js
canvas.width=960;
canvas.height=540;
canvas.toDataURL('image/jpeg',0.85)
```
- **Evidence** — The actual tool returned `JavaScript execution exceeds the 64000-byte strict auto-review limit`.
- **Engineering Analysis / Root Cause** — The agent placed a large image payload inside executable source without considering the tool's source-size limit. Poster generation succeeded, but saving the asset was rejected.
- **Corrected Production Code** — Not Applicable. The agent extracted a 480 × 270 JPEG at quality 0.65 and saved that smaller poster. The generated base64 payload was 18,400 characters.

Corrected generation settings from the successful command follow.

```js
canvas.width=480;
canvas.height=270;
canvas.toDataURL('image/jpeg',0.65)
```
- **Verification Method** — Inspect the write result, open the local JPEG, and reload the ReelCard in Chrome.
- **Verification Result** — The write succeeded. Local image inspection showed the keyboard frame, and Chrome displayed it in the video element.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

## EX1-AI-003 — Fixed reel height overflowed with enlarged text

- **Affected File** — frontend/src/styles.css, .reel-card layout.
- **Original AI-Generated Snippet** — The original production declarations are reproduced below.

```css
.reel-card {
  display: grid;
  grid-template-rows: auto minmax(10rem, 1fr) auto;
  height: 100dvh;
  max-width: 70rem;
  margin-inline: auto;
  padding: 1rem;
  gap: 1rem;
  border-bottom: 1px solid #36414d;
}
```

- **Evidence** — At Chrome viewport 320 × 640 with root text set to 200%, the first card measured 640px high while its scrollHeight was 1676px. The contentFits check returned false.
- **Engineering Analysis** — Enlarged header/details text plus the minimum video track exceeded the fixed card height. Content extended beyond its reel and could overlap the next snap item.
- **Root Cause** — The agent treated viewport height as an unconditional card height instead of a minimum when content needs more space.
- **Corrected Production Code** — The actual shared height contract and corrected card/video layout are reproduced below.

```css
.reel-card,
.reels-info {
  min-height: 100dvh;
  scroll-snap-align: start;
  overflow-wrap: anywhere;
}

.reel-card {
  display: flex;
  flex-direction: column;
  max-width: 70rem;
  margin-inline: auto;
  padding: 1rem;
  gap: 1rem;
  border-bottom: 1px solid #36414d;
}

.reel-video-frame {
  position: relative;
  flex: 1 0 10rem;
  min-height: 10rem;
  min-width: 0;
  overflow: hidden;
  background: #050607;
}

.reel-video {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

- **Verification Method** — Repeat the same viewport/text enlargement check, inspect normal portrait/landscape sizes, and test native keyboard snapping. Run the production build.
- **Verification Result** — At 200% text, card height became 1701px and scrollHeight 1700px, with contentFits true and no horizontal overflow. At normal text size, the checked cards matched viewport height. PageDown snapped from 0 to 640px at the mobile viewport. npm run build passed.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

The Wikimedia thumbnail download was blocked with HTTP 403. This external service restriction is excluded from AI failure counts. The poster was extracted from the successfully downloaded CC0 video instead.

The pre-implementation scaffold check intentionally failed because EX1 had no package.json. This is expected Contract → Fail Test evidence and is excluded from AI failures. No legacy code was supplied, and the slide's historical bugs are excluded from the count.

## Recording requirements

For each actual failure, record Failure ID, Title, Affected File, Original AI-Generated Snippet, Evidence, Engineering Analysis, Root Cause, Corrected Production Code, Verification Method, Verification Result, and Status.

Hallucination Tracking must preserve real generated snippets and observed evidence. Engineering Analysis must explain cause and impact. Verified Manual Fix must distinguish the agent's correction and checks from student manual verification.

Use Detected & Fixed, Detected & Unresolved, Not Detected, Not Applicable, or Not Verified according to actual evidence. Record all genuine failures. Aim for around three representative examples if available, without manufacturing errors or logs. Intentional TDD failures and instructor-injected bugs are excluded.

## Verification limits

Exercise 1.1 has agent-run tests and earlier real Chrome playback observations. MongoDB counter atomicity and concurrent HTTP requests have been verified in the scoped stress test. Measured 60fps, physical-device coverage, other browser engines, screen readers, and student manual verification remain Not Verified.

Agent-run initialization checks passed dependency installation, frontend build, backend syntax validation, an ephemeral Express HTTP check with the expected 404, and a read-only Mongoose connection/ping to lab05_ex1. README.md records the exact scope of these checks. No feature result is inferred from scaffold verification.

## Exercise 1.1 completion evidence

No additional verified AI-generated failure was identified in the Exercise 1.1 completion task. The count at that checkpoint was three. The later backend test-harness failure is recorded as EX1-AI-004.

Before implementation, npm test reported six observer test failures and a missing AudioMarquee import. This was the intentional TDD stage and is excluded from failure counts. After implementation, all 7 tests passed and the production build passed. Tests cover threshold boundaries, rejected playback, offscreen pause, cleanup, obsolete callbacks, delayed play resolution, replacement lifecycles, and keyboard marquee controls.

Real Chrome playback at 375 × 812 showed paused states [false, true, true] initially, then [true, false, true] after scrolling to the second card, and [true, true, false] after rapid scrolling ended on the third. The marquee pause control produced animation-play-state paused. Reduced-motion emulation disabled animation. Agent browser checks are distinct from student manual verification, which remains Not Verified.

No legacy react-ticker or MUI v4 source was present. Native controls and CSS keyframes were implemented directly. No legacy example was counted as an AI failure.

## Basic backend verification evidence

Before implementing the model and connection module, the backend tests intentionally failed with ERR_MODULE_NOT_FOUND. This expected TDD result is excluded. The first implementation run exposed the real mock-restoration failure described in EX1-AI-004. After correction, all 8 backend tests passed against MongoDB Local lab05_ex1.

The initial collection count was 0. Seed upserts inserted three explicitly illustrative records. Repeated runs preserved existing records and numeric counts. The seed CLI and syntax checks passed. The actual server startup read backend/.env, listened on port 3001, and returned status 200 with three reels through GET /api/v2/reels. The server was stopped after verification.

No legacy Mongoose callbacks or obsolete connection flags existed in the scaffold. At the basic backend checkpoint, atomic endorsement, concurrency, frontend API integration, and student manual verification were Not Verified. The subsequent atomic-route results follow below. Current verified AI failure count is four, with all four corrected by the agent.

## Atomic endorsement verification evidence

No additional verified AI-generated failure was identified during the atomic endpoint task. The actual failure count remains four.

Before implementation, 8 tests passed and 5 new endpoint tests failed against the missing route. The red-stage stress run recorded baseline 7, 50 requests, 0 successes, 50 failures, and final count 7. These expected TDD failures are excluded from AI failure counts.

After implementation, all 13 backend tests passed and syntax checks passed. The tests assert exact update arguments `{ $inc: { endorsements: 1 } }` with `{ new: true, runValidators: true }`, the updated response, persisted increment, malformed-ID 400, missing-reel 404, and generic database-error 500. The error simulation is a controlled test mock, separate from the real database concurrency test.

The actual successful stress diagnostic was `MongoDB lab05_ex1 stress: baseline=7, requests=50, successes=50, failures=0, final=57, delta=50`. Returned counts covered 8 through 57 once each. Temporary test records were deleted by exact fixture ID. These are agent-run HTTP/MongoDB checks. Student manual verification remains Not Verified. Frontend endorsement integration awaits Sprint 2.

## Sprint 2 integration evidence

No additional verified AI-generated failure was observed. The failure count remains four. The frontend now loads MongoDB-backed GET data and sends PATCH from Endorse. Its per-card pending guard prevents duplicate in-flight local submissions, and the displayed count uses the server response. Failed requests are shown without automatic increment retries.

Integration tests were added after the implementation in this task. No red-test stage is claimed for those tests. Nine frontend tests passed, all 13 backend tests passed, and the build passed.

Chrome at 375 × 812 confirmed a real Endorse click changing the first demo count from 0 to 1 in GET data and rendered text. This intentional demonstration increment remains stored. Rapid scrolling through indices 0, 2, 1, 0, 2 ended at scrollTop 1624 and paused states [true, true, false]. The repeated real-MongoDB stress test recorded 50 requests, 50 successes, 0 failures, baseline 7, final 57, and delta 50 on a temporary fixture.

These are agent-run checks. The stress test represents simultaneous HTTP clients. Multiple physical users clicking simultaneously, measured 60fps, other browser engines, physical devices, and student manual verification remain Not Verified.

## Final review execution record

The agent reran the existing checks on December 4, 2026. npm test passed all 9 frontend tests. npm run test:backend passed all 13 backend tests, including the real MongoDB concurrency test. npm run build passed, and npm run check:backend passed. The current review required no production source change.

The final stress diagnostic was `MongoDB lab05_ex1 stress: baseline=7, requests=50, successes=50, failures=0, final=57, delta=50`. Historical browser observations above are labeled as prior evidence. No fresh performance trace, manual student result, or fabricated before-fix snippet is claimed.

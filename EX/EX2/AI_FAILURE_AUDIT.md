# EX2 AI Failure Audit

## Scope and evidence policy

Final engineering review on December 5, 2026 covers Exercise 2.1 and Exercise 2.2 in EX/EX2. Baseline commit: ac99081. Review follows project-rules.md and Contract → Fail Test → Implement → Refactor.

**Verified production-code failures: 1 (EX2-AI-003). Historical AI tooling failures: 2 (EX2-AI-001 and EX2-AI-002).** Tooling mistakes are preserved separately and do not count as broken messaging implementation snippets. No additional verified production-code failures were identified. No legacy source or instructor-injected bugs were used as AI failure evidence.

Hallucination Tracking records actual source/commands and observed failures. Engineering Analysis explains the mistaken assumption and its impact. Verified Manual Fix distinguishes an AI-authored correction, automated verification and student verification. **All corrections below were made by the AI agent. Student manual correction and verification are Not Verified.** No student manual fix, live Firebase success, Profiler result or Network Inspection result is claimed.

## EX2-AI-003 — Cursor close incorrectly treated as a fatal Change Stream error

- **Failure ID:** EX2-AI-003.
- **Title:** Resumable cursor closure stops the realtime backend.
- **Affected File:** backend/server/changeStream.js, introduced in ac99081. Its error callback invokes shutdown(1) in backend/src/server.js.
- **Status:** Detected & Fixed by AI; student manual verification Not Verified.

### Original AI-Generated Snippet

This is the actual committed code, preserved before correction:

```js
function fail(error) {
  if (stopped) return;
  void stop().catch(() => {});
  onError(error);
}

messageStream.on('error', fail);
messageStream.on('close', () => fail(new Error('Message Change Stream closed unexpectedly')));
```

### Evidence

Source inspection of the installed MongoDB driver 6.20.0 found that _processErrorStreamMode closes the old cursor before _resume for eligible resumable errors. _createChangeStreamCursor forwards cursor close events to the ChangeStream. The installed Mongoose wrapper also forwards close events.

An agent-run local driver probe created an unconnected MongoClient/ChangeStream, attached a close listener and called stream.cursor.close(). Actual output:

```json
{"closeEvents":1,"changeStreamExplicitlyClosed":false,"networkConnectionOpened":false}
```

This diagnostic uses SDK internals to demonstrate event semantics; production code does not use those internals. The probe made no MongoDB connection or data write. It does not prove successful recovery against a live Replica Set.

The new regression test, `cursor close during driver resume does not stop broadcasting`, then emitted close followed by an insert on the mocked watch stream. Before the fix, the four Change Stream tests reported 3 passed / 1 failed. The regression failed at errors.length with actual 1, expected 0 (`1 !== 0`). This exposed existing committed code; the agent did not insert faulty production code to create the failure.

### Engineering Analysis

The slide requires resilient insert-event streaming. A cursor lifecycle notification does not necessarily mean the logical subscription has failed. Calling fail on every close set stopped, closed the stream, invoked server shutdown and suppressed the next queued insert. A recoverable transport interruption could therefore stop HTTP and realtime service instead of allowing the driver's normal resume path.

### Root Cause

The AI incorrectly equated a cursor close event with a terminal Change Stream error. The original mock test reinforced that assumption by expecting every close to be fatal.

### Corrected Production Code

The exact corrected listener section is:

```js
messageStream.on('error', fail);
// Cursor close can be part of driver-managed resumption; terminal errors use 'error'.
return stop;
```

The unconditional close listener was removed. Insert filtering, serial Pusher publishing, the bounded duplicate guard and explicit stop()/close() cleanup remain in place. Terminal error events and rejected pusher.trigger calls still call fail and stop the backend. No custom reconnect loop was introduced.

### Verification Method

1. Reproduce the SDK close-event behavior without connecting to MongoDB.
2. Run the regression against the existing production implementation and observe failure.
3. Remove the erroneous close listener and replace the old close-is-fatal test with the regression.
4. Run `npm run test:backend` with MONGODB_URI pointing to local lab05_ex2 and `npm run check:backend`.
5. Review the patch for scope and consistency. No broader refactor was needed.

### Verification Result

After correction, all 15 backend tests passed, including continued broadcasting after cursor close, exact insert payload, duplicate suppression, terminal error handling, trigger rejection and idempotent cleanup. Backend syntax checks passed. The API tests used real lab05_ex2 persistence; Change Stream/Pusher event tests used mocks. Real Replica Set failover/resumption remains Not Verified. AI-authored fix and agent-run verification are complete; student manual verification remains Not Verified.

## Final engineering checks

| Area | Finding and evidence | Status |
| --- | --- | --- |
| WebSocket leak / connection dependencies | useRealtimeRoom connection effect is exactly [roomId]. A separate layout effect updates the callback ref. Existing tests retain one client/subscription across 15 message-driven renders, callback changes and integrated sends. | Not Detected in source/mock tests; live WebSocket behavior Not Verified |
| Cleanup / stale callbacks | Cleanup sets active=false, calls channel.unbind_all(), unbinds state_change, unsubscribes the room and disconnects. Tests cover room switch, ignored queued old-room messages, unmount and StrictMode's initial disposable client. App unsubscribes its Firebase auth listener. | Not Detected in reviewed source and existing tests |
| Firebase v8 imports | Application imports use firebase/app and firebase/auth modular APIs, including initializeApp, getAuth and signInWithPopup. No firebase/compat import, firebase.auth() or firebase.initializeApp() namespace usage was found. | Not Detected |
| Hardcoded credentials | Application configuration comes from import.meta.env or process.env. Server service-account credentials and Pusher secret are not imported by the frontend. Tracked environment files are blank-value .env.example templates. Source pattern search and review found no embedded actual key/private key. This is a scoped review, not a guarantee about all possible secret formats or remote Git history. | Not Detected in reviewed EX2 source/templates |
| Token verification | Both routes use requireAuth and Firebase Admin verifyIdToken. Tests reject missing/expired-token outcomes, fail closed when authentication is unavailable and ignore forged senderUid/name/role/timestamps. The actual Admin wrapper test rejects absent server configuration. | Not Detected in source/test boundaries; real signed-token verification Not Verified |
| Trusted sender data | Message writes derive uid/name/allowed role from verified claims, defaulting role to user. Client identity fields are not spread into the model. | Not Detected |
| Change Stream resilience | Unconditional fatal close handling was reproduced and corrected as EX2-AI-003. Terminal errors and trigger failures remain handled. | Detected & Fixed; live recovery Not Verified |
| Broadcasts and stable keys | One Change Stream worker publishes insert events to room-${doc.roomId} with string _id, text, senderName and createdAt. POST only persists. Frontend history/POST/live deliveries merge by _id and JSX uses key={message._id}. | Not Detected in source/mock tests; live delivery Not Verified |
| Database schema | Required validated text, roomId, senderUid, senderName and role, with timestamps:true. Connection reads MONGODB_URI and fixes dbName to lab05_ex2. | Not Detected |
| Legacy bugs in the assignment | No supplied legacy EX2 implementation was available to attribute those bugs to the AI. | Not Applicable as AI failure evidence |

The single-process publisher remembers the last 1000 published document IDs in memory. This is a bounded duplicate guard, not durable exactly-once delivery across restarts or multiple servers. Public room channels follow the slide; private-room membership/access control is outside the implemented contract.

## Actual verification ledger

Commands were run by the agent during final review on December 5, 2026:

| Check | Actual result | Evidence boundary |
| --- | --- | --- |
| npm test | 16 passed, 4 test files | Firebase/Pusher/HTTP mocks, including 15 sends with one client/subscription and one row per message ID |
| npm run build | Passed, 32 transformed modules | Frontend build; run before the backend-only correction, frontend unchanged by this review |
| npm run test:backend, before correction | 15 passed | Existing suite did not catch the close/resume assumption |
| New close/resume regression, before correction | 3 passed / 1 failed | Existing production bug reproduced; not a fabricated TDD failure |
| npm run test:backend, after correction | 15 passed / 0 failed | Real local MongoDB API fixtures plus mocked Change Stream/Pusher and Firebase verification |
| npm run check:backend, after correction | Passed | Includes server/changeStream.js, server startup, auth middleware, model and routes |
| Local MongoDB hello command | database lab05_ex2, setName null, isWritablePrimary true | Read-only inspection; still standalone |
| Environment availability | frontend/.env and backend/.env absent | Firebase/Pusher credentials were not available for live verification |
| git diff --check | Passed | Final patch whitespace check |

Only test-owned message IDs were removed after API tests. No existing message data or MongoDB configuration was deleted/changed. Prior live startup rejected standalone MongoDB with `MongoDB Replica Set is required for Change Streams. Follow README setup.` The Replica Set prerequisite is still unmet.

## Historical tooling failures — retained separately

### EX2-AI-001 — Test runner invoked before installation finished

- **Failure ID:** EX2-AI-001.
- **Title:** Premature test invocation.
- **Affected File:** Agent shell command in the frontend workspace; no production source file.
- **Original AI-Generated Snippet:** `npm test` was invoked while dependency installation was still active.
- **Evidence:** Captured development output was `'vitest' is not recognized as an internal or external command`, exit code 1.
- **Engineering Analysis:** This command could not establish a valid TDD baseline because the runner was not yet installed. It did not demonstrate an application defect.
- **Root Cause:** The agent did not await installation completion.
- **Corrected Production Code:** Not Applicable. The corrected sequence was to await installation, run the missing-module/UI baseline, implement, then rerun tests/build.
- **Verification Method:** Historical installed-runner execution and subsequent test/build results; the failure was not recreated for this audit.
- **Verification Result:** After implementation, the original 6 auth/config tests and build passed. Final review passed all 16 current frontend tests.
- **Status:** Detected & Fixed by AI. Student manual verification Not Verified.

### EX2-AI-002 — Arguments forwarded through the wrong npm layer

- **Failure ID:** EX2-AI-002.
- **Title:** Incorrect preview invocation.
- **Affected File:** Agent shell command; no production source file.
- **Original AI-Generated Snippet:** `npm run dev:frontend -- --host 127.0.0.1`.
- **Evidence:** Captured output warned `"127.0.0.1" is being parsed as a normal command line argument` and `Unknown cli config "--host"`, then invoked `vite 127.0.0.1`.
- **Engineering Analysis:** The root script delegates to another npm script. The mistaken forwarding made Vite receive a positional project-root argument, so that process was not valid application-preview evidence.
- **Root Cause:** The agent applied single-script forwarding to nested npm scripts.
- **Corrected Production Code:** Not Applicable. The corrected command from EX/EX2 was `npm run dev --workspace frontend -- --host 127.0.0.1 --port 5174`. The incorrect preview was stopped.
- **Verification Method:** Historical direct-workspace invocation and actual Chrome inspection. No browser check was repeated or claimed during this final backend correction.
- **Verification Result:** Correct output was `vite --host 127.0.0.1 --port 5174`. Chrome loaded the real missing-config UI at 375×812 and 1440×900 with no horizontal overflow; mobile buttons measured 44px high.
- **Status:** Detected & Fixed by AI. Student manual verification Not Verified.

Registry download timeouts, sandbox localhost restrictions and the missing Replica Set are environment limitations, excluded from AI failure counts. Expected missing-feature TDD failures and instructor-injected bugs are also excluded.

## Verified Manual Fix and pending Live Defense

AI-authored corrections and automated checks are documented above. **Verified student manual fixes: none supplied.** Student execution, acceptance and manual verification are Not Verified. The student should inspect EX2-AI-003's diff, run its regression and record their own observations before claiming a manual verification.

Live Firebase sign-in, real ID-token signature/project/expiry checks, MongoDB Change Stream delivery, Pusher broadcasts, actual stream resumption, and one persistent application WebSocket across 15 messages remain **Not Verified**. No services were simulated and reported as real. README contains the user-operated Replica Set/Firebase/Pusher setup and the pending two-tab, 15-message Network Inspection checklist. Exclude Vite HMR sockets and StrictMode's disposed initial connection when recording actual application connections. Complete that checklist with real observations after configuration; do not infer live success from the mocked tests.

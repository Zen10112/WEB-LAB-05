# EX2 AI Failure Audit

Initialization had no verified AI-generated failure. The current verified count is two tooling failures, recorded below. No verified production-code failure has been identified; tooling failures are explicitly distinguished from broken application snippets.

## EX2-AI-001 — Tests launched before dependency installation completed

- **Affected File** — Test invocation in the frontend workspace. Application code was not involved.
- **Original AI-Generated Snippet** — `npm test` was run while the Firebase/test-tool installation command was still active.
- **Evidence** — Actual output was `'vitest' is not recognized as an internal or external command` with exit code 1.
- **Engineering Analysis / Root Cause** — The agent did not await the dependency installation result before invoking its test runner. This failure could not establish the intended TDD baseline.
- **Correction** — The agent awaited installation, then ran the real missing-module tests before implementation. The installed runner reported the missing firebase.js module and four missing-auth-UI test failures. After implementation, all 6 tests passed and the build passed.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

The Firebase package download separately timed out at the npm registry with FETCH_ERROR. This network restriction is excluded from AI failure counts. A cached retry completed successfully. npm initially reported four high-severity transitive gRPC findings; a same-major patched dependency override resolved them, with 0 vulnerabilities reported after npm update. No Firebase v8 namespace was added.

## Authentication/UI verification evidence

Six tests passed using Firebase SDK mocks. They cover environment-based initialization, missing configuration, initial sign-in state, popup success/cancellation, and listener cleanup. Build succeeded with Firebase 12.19.0. Chrome checked the actual missing-config UI at 375 × 812 and 1440 × 900 with no overflow and 44px button heights.

No real Firebase project configuration was present. Google popup completion, real persisted sessions, and student manual verification remain Not Verified. No real-login result is inferred from mocks. Composer delivery is visibly pending its separate task.

The local MongoDB deployment is standalone. Its missing Replica Set is a prerequisite gap, excluded from AI failure counts. Service inspection through CIM was denied by environment permissions. No configuration edits or service restarts were performed.

During future work, preserve Hallucination Tracking with original snippets and actual error evidence. Engineering Analysis must explain root cause and technical impact. Verified Manual Fix must distinguish agent corrections from student manual verification, which is currently Not Verified.

For each actual failure, record its ID, title, affected file, original snippet, evidence, root cause/impact, correction, verification method/result, and status. Never manufacture failures or count expected TDD failures or instructor-injected bugs. Service integration and Change Stream delivery are Not Verified.

Initialization verification passed dependency installation, frontend build, backend syntax checks, and connection to lab05_ex2. A read-only $changeStream probe returned MongoDB code 40573 with `The $changeStream stage is only supported on replica sets or mongos`. This confirms the environment prerequisite, and is excluded from AI failure counts. No data writes, Replica Set initialization, or MongoDB service changes were performed.

## Pusher lifecycle task evidence

No additional verified AI-generated failure was identified. The actual failure count remains one. Before implementation, the new hook suite failed to resolve useRealtimeRoom.js, while six existing tests passed. This intentional TDD failure is excluded.

After implementation, all 12 tests and build passed. Pusher mocks verified the configured room/event, latest callback, a single client/subscription across 15 message-driven updates, room-change cleanup, obsolete event suppression, and StrictMode cleanup. Connection effect source uses exactly [roomId]. Cleanup calls unbind_all, unsubscribe, and disconnect. Refactor review retained the separate callback-ref update to preserve that dependency contract.

These are agent-run mock tests. Live socket persistence across 15 messages, actual delivery, and student manual verification remain Not Verified. The hook has no polling or custom reconnect mechanism. The existing chat UI is awaiting its integration task.

## Message API and Firebase Admin task evidence

No additional verified AI-generated failures were identified in this task. The actual failure count remains one. The deliberate pre-implementation test run failed with ERR_MODULE_NOT_FOUND for src/models/Message.js; this TDD baseline is excluded from AI failures.

The first MongoDB test run inside the sandbox failed in its connection setup with MongooseServerSelectionError / connect ETIMEDOUT 127.0.0.1:27017. The same tests passed after granting local-network execution permission. This environment restriction is excluded from AI failures. MongoDB service/configuration was not changed.

Agent-run verification on December 5, 2026:

- npm run test:backend passed 11 tests with the real local lab05_ex2 database. Tests created unique-room fixtures and removed only their own inserted document IDs.
- HTTP tests mock Firebase Admin verification results. They check missing/invalid/expired token responses, authentication-unavailable responses, schema limits, trusted sender identity/custom-claim roles, ignored forged fields/timestamps, persistence, chronological room-scoped reads, empty rooms, malformed inputs/JSON, body limits, and generic database errors.
- A separate test uses the actual Firebase Admin wrapper to verify that absent server credentials fail closed, without contacting Firebase.
- npm run check:backend passed; all 12 existing frontend tests and npm run build passed. Firebase Admin installation reported 0 vulnerabilities.

Production code uses Firebase Admin verifyIdToken, env-only service-account credentials and MONGODB_URI, and the lab05_ex2 database. No client-controlled senderUid/role is persisted. Role defaults to user unless a verified token contains an allowed custom claim. No Change Stream or backend Pusher publisher is implemented in this task.

Real Firebase signature/project/expiry verification with an actual signed client token remains **Not Verified**, because server credentials and a real session token were not supplied. HTTP test doubles do not prove live Firebase authentication. Student manual fixes and manual verification remain **Not Verified**. No manual-fix claim is made.

## EX2-AI-002 — Incorrect argument forwarding for the preview command

- **Affected File** — Agent shell invocation; no production file was broken.
- **Original AI-Generated Snippet** — `npm run dev:frontend -- --host 127.0.0.1`.
- **Evidence** — Actual nested npm output warned `"127.0.0.1" is being parsed as a normal command line argument` and `Unknown cli config "--host"`. The frontend script then ran `vite 127.0.0.1`, rather than passing a host option to Vite.
- **Engineering Analysis** — The root script delegates to another npm workspace script. Forwarding arguments through that extra layer was incorrect. Vite received a positional project-root argument, so that process could not be used as evidence of a correctly configured project preview.
- **Root Cause** — The agent applied single-script argument forwarding to a nested npm script.
- **Corrected Production Code** — Not Applicable; this was a tooling command. The corrected invocation was `npm run dev --workspace frontend -- --host 127.0.0.1 --port 5174` from EX/EX2. The incorrect preview was stopped.
- **Verification Method** — Run the workspace script directly, then load the real application with Chrome DevTools. Local preview required network permission because the sandbox instance timed out; this environment restriction is excluded from AI failures.
- **Verification Result** — Correct command output was `vite --host 127.0.0.1 --port 5174`. Chrome loaded the EX2 setup-state UI. At 375 × 812, scrollWidth equaled viewport width and both buttons measured 44px high. At 1440 × 900, there was no horizontal overflow.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified. No student manual fix is claimed.

## Change Stream and chat integration task evidence

Before implementation, the new backend suite failed with ERR_MODULE_NOT_FOUND for backend/server/changeStream.js. The frontend suite failed to resolve messages.js while the existing 12 tests passed. These intentional TDD failures are excluded from AI failures.

After implementation, npm test passed 16 frontend tests and npm run test:backend passed 15 backend tests. Build and the extended backend syntax checks passed. The API tests used real local MongoDB with mocked Firebase verification and cleaned up their own fixture IDs. Change Stream tests used Message.watch/EventEmitter and Pusher trigger mocks. They verified the insert pipeline, exact payload, string document ID, duplicate suppression, terminal stream errors, unexpected closure, rejected trigger handling and idempotent cleanup.

The integrated frontend test sent 15 messages through mocked HTTP/Pusher, received overlapping POST/event deliveries, and rendered exactly 15 rows on one client/subscription. Another test verified late-history/live-event merging and history refresh after SDK re-subscription without replacing the client. Failed writes retained the draft. JSX uses key={message._id}; both HTTP and live deliveries merge by the same ID. The connection effect still depends exactly on [roomId]. No polling or custom reconnect loop was added.

Read-only inspection of the real local MongoDB returned database lab05_ex2, setName null and isWritablePrimary true. Starting the realtime backend exited with `MongoDB Replica Set is required for Change Streams. Follow README setup.` This is an expected prerequisite rejection, excluded from AI failures. MongoDB configuration was not changed. Backend and frontend .env files were absent. Live Firebase verification, real MongoDB insert-to-Pusher delivery, driver resumption against an actual Replica Set, and one actual WebSocket across 15 messages are **Not Verified**. Browser inspection verified only the real missing-configuration UI, not a signed-in conversation.

Broadcast ownership is confined to one Change Stream worker. The POST route only persists. A bounded in-memory ID guard suppresses the last 1000 repeated insert IDs within a process; the frontend merges all received IDs. This does not claim durable exactly-once publishing across restarts or multiple server processes. Fatal delivery errors stop the backend and require operator repair/restart. Stored history can be reloaded after recovery. README contains the pending real-service Live Defense checklist. Student manual verification remains **Not Verified**.

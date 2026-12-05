# EX3 AI Failure Audit

## Preparation scope

The preparation task created an independent EX3 baseline from reviewed EX2 commit 9df0dec. Reused code includes Firebase Modular auth, useRealtimeRoom, the messaging API and Change Stream publisher. Database, package identities, page title, backend logging/port and frontend proxy are scoped to EX3. Later tasks add read-only evidence search and a consent-gated sendSupportMessage tool, with native API limitations documented below.

## Hallucination Tracking

No verified AI-generated failures were identified during this preparation task. A deliberate pre-initialization smoke check failed with ENOENT for EX/EX3/backend/src/database.js, confirming the project was absent. This expected setup baseline is excluded from AI failures.

EX2's previously fixed Change Stream close/resume issue is inherited in its corrected form. It is not counted as a newly generated EX3 failure. Historical EX2 tooling errors are not relabeled as EX3 failures.

## Engineering Analysis

EX3 owns its source, lockfile and installed dependencies. dbName is lab05_ex3 and backend port is 3003, with the matching Vite proxy. Credentials are blank templates, not copied secrets. Reusing another exercise's source via runtime imports or copying real .env files would violate isolation; neither is part of this scaffold. A separate EX3 Pusher app is required to isolate identically named public room channels.

## Verified Manual Fix

No verified EX3 failure currently requires a correction. Student manual fixes and student manual verification are Not Verified. All preparation changes and automated checks are agent-authored/run; no manual-fix claim is made.

## Verification

Agent-run checks in EX3 on December 5, 2026:

| Check | Actual result | Boundary |
| --- | --- | --- |
| Initial project contract check | ENOENT before initialization; passed after preparation | Expected setup baseline, not an AI failure |
| Package/lockfile identity checks | Passed for lab05-ex3 and both workspaces | No EX2 package identity retained |
| npm ci --prefer-offline | Passed, 0 vulnerabilities reported | EX3 owns its installation; no new dependency categories added |
| npm test | 16 passed, 4 test files | Firebase/Pusher/HTTP mocks; reused tests executed again in EX3 |
| npm run test:backend | 15 passed | Real MongoDB lab05_ex3 HTTP fixtures; Firebase verification and Change Stream/Pusher events mocked |
| npm run build | Passed, 32 transformed modules | Frontend production build only |
| npm run check:backend | Passed | Backend JavaScript syntax checks |
| MongoDB hello | database lab05_ex3, setName null, isWritablePrimary true | Read-only check; existing deployment is standalone |
| Source/configuration isolation | lab05_ex3 and proxy port 3003 verified; no EX2 runtime references found | EX0/EX1/EX2 have no Git diff; no real .env files copied |

API tests explicitly assert mongoose.connection.name is lab05_ex3 and delete only the message IDs created by that test run. No existing EX3 data was removed; no other exercise's database was accessed and no MongoDB service configuration was changed. The EX2 cursor-close regression was rerun successfully from EX3 without reclassifying its historical bug as a new EX3 failure.

Real Firebase sign-in, signed-token verification, Change Stream delivery and Pusher traffic are Not Verified until credentials and Replica Set configuration are supplied. Sprint 3's exact one-active-WebSocket-across-10-messages metric is Not Verified; the passing inherited 15-message mock cases cannot establish it. Student manual verification and browser accessibility checks for EX3 are Not Verified.

For each real future failure, record Failure ID, Title, Affected File, Original AI-Generated Snippet, Evidence, Engineering Analysis, Root Cause, Corrected Production Code, Verification Method, Verification Result and Status. Use Detected & Fixed / Detected & Unresolved / Not Detected / Not Applicable / Not Verified according to evidence. Do not fabricate failures, logs, manual verification, browser results or service success. Exclude deliberate TDD failures and instructor-injected bugs.

## Exercise 3.1 — API compatibility and actual checks

**Hallucination Tracking:** No verified production-code failures were identified in this task. One verification-documentation error was detected and corrected below. Before implementation, the new test suite failed to resolve useEvidenceMcp.js. This deliberate missing-feature TDD baseline is excluded from AI failures. The supplied slide's outdated API is a compatibility difference, not an AI-generated failure.

**Engineering Analysis:** Official WebMCP documentation checked on December 5, 2026 uses document.modelContext, inputSchema and annotations.readOnlyHint. The registration AbortSignal unregisters the tool; current API has no unregisterTool method. See the [current draft](https://webmachinelearning.github.io/webmcp/) and [Chrome lifecycle guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/agentic-javascript-tools). The hook uses that real API, feature-detects it and installs no polyfill. Only read-only, labeled illustrative local clip metadata is exposed. Query execution does not invoke messaging, mutate state/storage or fetch data. Frozen flat fixture records and copied results preserve source data. A committed ref keeps data current while registration remains stable.

**Verification Method / Result:** Agent-run npm test passed all 23 tests across five files. Seven new tests cover unsupported/null/incomplete APIs, schema/annotations, both players and clip kinds, invalid inputs/unknown players, detached query results, latest data without re-registration, registration rejection/synchronous exceptions, cleanup, StrictMode and cancelled executions. fetch was mocked and asserted unused by the search tool. npm run build passed with 34 modules. No backend source/dependencies changed; its preparation results above are historical and were not rerun for this frontend-only task.

**Actual browser evidence:** On the EX3 page at http://127.0.0.1:5175, Chrome reported HeadlessChrome/138.0.0.0, secureContext true, documentModelContext false and navigatorModelContext false. The unavailable-search message and chat UI were present. scrollWidth and viewport width were both 1883. No API was injected into the browser. Registration mocks exist only in tests and are not native-browser evidence.

**Status:** One documentation failure Detected & Fixed; no verified production-code failure. Native registration, agent discovery/execution and abort-based removal remain **Not Verified** on a browser implementing the current API. No successful native result or student manual fix is claimed. Student manual verification remains **Not Verified**. Exercise 3.2 and Sprint 3 remain outside this task.

### EX3-AI-001 — Incorrect viewport width in the browser verification note

- **Failure ID / Title:** EX3-AI-001, inaccurate recorded viewport width.
- **Affected File:** AI_FAILURE_AUDIT.md, Exercise 3.1 browser evidence paragraph.
- **Original AI-Generated Snippet:** `scrollWidth and viewport width were both 1440.`
- **Evidence:** The actual Chrome evaluation returned `"scrollWidth":1883,"width":1883`. It did confirm no horizontal overflow, but did not confirm a 1440px viewport.
- **Engineering Analysis:** The equality/no-overflow conclusion remained valid; the numerical viewport description was inaccurate and could mislead a reviewer about what size was checked.
- **Root Cause:** The agent assumed an earlier viewport size while writing the note in the same orchestration call as the browser check, before reading its actual result.
- **Corrected Production Code:** Not Applicable; application code was unaffected. Corrected documentation is `scrollWidth and viewport width were both 1883.`
- **Verification Method:** Compare the note with the actual browser tool response, then correct the note to that observed value.
- **Verification Result:** The note now matches the returned 1883/1883 values. No responsive check at 1440px is claimed for this task.
- **Status:** Detected & Fixed by the AI agent. Student manual verification is Not Verified.

## Exercise 3.2 — sendSupportMessage task

**Hallucination Tracking:** No new verified AI-generated failure was identified in this task. The total remains one documentation failure (EX3-AI-001), with zero verified production-code failures. The new test suite first failed to resolve the absent useSupportMessageMcp.js module. This intentional TDD baseline is excluded from failure counts. The slide/API mismatch is not relabeled as an AI failure.

**Engineering Analysis:** The [historical WebMCP proposal](https://webmachinelearning.github.io/webmcp/docs/proposal.html) documents requestUserInteraction(callback) on the client passed to execute, rather than the slide's navigator.modelContext.requestUserInteraction({type,prompt}). The [current draft](https://webmachinelearning.github.io/webmcp/) has no requestUserInteraction method. Production code checks the execution client's real capability and cancels if absent. No global method, polyfill or invented equivalent is installed. The test-only capability mock is not native-browser evidence.

Validated room/message primitives are captured before awaiting confirmation. The callback shows those same values in a native confirm dialog. Both a true dialog result and a true interaction result are required. Even a client returning true without invoking the callback cannot bypass approval. Cancellation, interaction rejection and unavailable dialogs return cancellation without token acquisition or messaging requests. Registration/unmount/sign-out/execution signals prevent delayed approval from sending; messageRequest checks the signal after awaiting the token so cancellation during token acquisition also prevents fetch. The existing server middleware continues verifying Firebase ID tokens and deriving sender identity. No backend file, dependency or other exercise was modified.

**Verification Method / Result:** Agent-run npm test passed 33 tests in six frontend files. Ten new tests cover deferred Approve (zero network/token activity before approval, then exactly one POST with reviewed text/room and Firebase Bearer token), Cancel (zero token/fetch), missing/rejected/bypassed confirmation, unavailable dialog, invalid inputs, changed caller arguments, unmount/sign-out, cancellation while acquiring a token, StrictMode cleanup and API error without automatic retry. npm run build passed with 35 modules. Existing evidence search, authentication, chat and room lifecycle tests remained green. No real message was sent by these mock tests. Backend was unchanged; its earlier results were not rerun or presented as fresh results here.

**Verified Manual Fix / Status:** No new failure required a corrective production patch. Implementation and verification are AI-authored/agent-run. Student manual fixes and manual verification are **Not Verified**. Native WebMCP Approve/Cancel, actual requestUserInteraction availability and real Firebase-authenticated persistence remain **Not Verified**. In a current client lacking the interaction capability, the implemented result is cancellation, not a successful send. No llms.txt, new consent framework or Sprint 3 result is claimed.

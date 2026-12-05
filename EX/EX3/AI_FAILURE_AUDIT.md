# EX3 AI Failure Audit

Current verified total: **0 production-code failures, 1 documentation failure (EX3-AI-001) and 1 tooling/editing failure (EX3-AI-002)**. Task sections below preserve their historical results; the latest task evidence appears at the end.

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

## Exercise 3.2 — llms.txt, styling and accessibility task

**Hallucination Tracking:** No new verified production-code failure was identified. One editing-tool failure occurred while updating README and is recorded as EX3-AI-002 below. The intentional pre-implementation accessibility test failed because aria-live was null rather than explicit polite. The previous log role already implied polite semantics; this missing-explicit-attribute baseline is not treated as an AI failure.

**Engineering Analysis:** The requested Tailwind CSS/Vite plugin and lucide-react were added only to EX3. Existing room/message CSS moved into ChatRoom.module.css and shell/flex layout uses Tailwind utilities. No styled-components/phosphor-react import/package existed to remove. Styling changes retain the existing palette/layout. Decorative SVGs use aria-hidden=true and focusable=false, while button text provides the name. The log is explicitly polite, keyboard-focusable and styled with a visible focus outline.

llms.txt describes the actual REST/tool schemas, body/string constraints, authentication and consent behavior. Source review found no rate limiter; the file states there is no enforced application request quota and no implemented quota-based 429 path. Agent-use policies are distinguished from implemented security boundaries: no claim is made for a prompt-injection detector, server-verified human consent, private-room authorization or provider quota. Backend behavior was not changed.

**Verification Method / Result:** npm test passed 34 tests in six frontend files; npm run build passed (2231 modules transformed; bundled JS 389.62 kB). The new keyboard test tabs through log → composer → Send, then uses Enter to send a mocked message. Existing search, consent, chat and authentication tests stayed green. Dependency installation reported 0 vulnerabilities. The built llms.txt matched the source file byte-for-byte, and actual browser fetch returned 200 text/plain.

Actual Chrome setup-state measurements on December 5, 2026:

| Viewport | document scrollWidth | Main width | Button heights |
| --- | --- | --- | --- |
| 320×812 | 320 | 320 | 44px / 44px |
| 768×1024 | 768 | 768 | 44px / 44px |
| 1440×900 | 1440 | 832 | 44px / 44px |

The log had aria-live=polite and tabIndex=0. An actual Tab key focused it; computed outline was solid, 3px, rgb(36,108,156). The accessibility tree exposed named buttons, a labeled textbox, headings, status messages and the polite Messages log. Button SVGs were aria-hidden. At 1440×900, main min-height was 900px and header display was flex, confirming the compiled layout utilities. A 320px full-page screenshot was inspected. No horizontal overflow was found at the measured widths.

Source-palette contrast calculations were body text/gray background 13.24:1, body text/white 14.34:1, white/enabled-button background 8.62:1, timestamp/gray 5.96:1, focus outline/white 5.68:1 and input border/white 4.26:1. These calculations and setup-state browser checks do not prove every signed-in state or full WCAG 2.2 conformance.

**Verified Manual Fix / Status:** Changes and checks are AI-authored/agent-run. Student manual verification, actual screen-reader announcements, signed-in browser keyboard interaction, Google popup accessibility, native WebMCP consent and live service delivery remain **Not Verified**. Backend tests were not rerun for this frontend/documentation-only task. No other exercise or MongoDB configuration was changed. No full accessibility certification or Sprint 3 metric is claimed.

### EX3-AI-002 — README patch used nonmatching line context

- **Failure ID / Title:** EX3-AI-002, failed documentation patch context.
- **Affected File:** Agent apply_patch invocation targeting README.md; production code was unaffected.
- **Original AI-Generated Snippet:** A removal line starting `-Native Approve/Cancel and real authenticated persistence remain **Not Verified** in the current environment.` was used as if that sentence occupied a complete line. A follow-up used a stale introductory paragraph.
- **Evidence:** Both actual tool calls returned `apply_patch verification failed: Failed to find expected lines`. Reading the file showed the sentence embedded within a longer paragraph and an already updated introduction.
- **Engineering Analysis:** The tool rejected the unmatched edits; those attempts did not update the document. This delayed documentation completion but introduced no application defect or test failure.
- **Root Cause:** The agent used partial/outdated line context instead of the file's current complete lines.
- **Corrected Production Code:** Not Applicable. After reading the actual paragraphs, the agent patched the complete matching lines and added the discoverability/accessibility section.
- **Verification Method:** Inspect the successful patch result and current README diff, then run git diff --check.
- **Verification Result:** The corrected patch completed successfully and the whitespace check passed. README now describes llms.txt, styling and the actual measured checks.
- **Status:** Detected & Fixed by the AI agent. Student manual verification is Not Verified. This is counted separately from production-code failures.

## Sprint 3 — integrated workspace verification

**Hallucination Tracking:** No new verified AI-generated failure was identified in this task. Counts remain zero production-code failures, one documentation failure and one tooling/editing failure. Existing App wiring already integrates the Firebase state, both WebMCP hooks and ChatRoom. No production defect was reproduced, so no faulty implementation, artificial failing test or unrelated refactor was created.

**Engineering Analysis:** App mounts useSupportMessageMcp for the signed-in Firebase user. The tool uses messageRequest and Firebase token acquisition; the API independently verifies tokens and persists trusted sender fields. The single insert publisher owns Pusher broadcasts. useRealtimeRoom receives those events with [roomId] connection dependencies, and ChatRoom merges stable document IDs into the polite log. This source-level integration was reviewed without modifying production code.

The new StrictMode App integration tests use explicit Firebase state, WebMCP registration/interaction, native-dialog and HTTP/Pusher mocks. Ten approved tool invocations flow through the real App hooks/messageRequest into mocked POST responses/events and the real ChatRoom. Each step checks the same sole active mock client, unchanged client-creation count during sends and one additional displayed message. Cleanup leaves zero active mock clients and removes the tools. The disposed initial StrictMode client is distinguished from the one active client. Cancel and absent interaction capability leave mock history and HTTP/token call counts unchanged.

A separate backend publisher test feeds 10 distinct insert events and duplicate replays through the actual publisher with mocked Message.watch/Pusher. It verifies one watcher and exactly 10 ordered room-general/chat-message broadcasts. This is not a real MongoDB Change Stream. The frontend test's delivery boundary is also mocked; these separate tests do not establish an actual end-to-end service pipeline or a real WebSocket connection.

**Verification Method / Result:** On December 5, 2026, npm test passed 36 tests across seven frontend files, npm run test:backend passed 16 tests, npm run build passed and npm run check:backend passed. Existing API tests used real lab05_ex3 persistence with mocked Firebase verification and removed only their own fixture IDs. A fresh read-only hello command returned database lab05_ex3, setName null and isWritablePrimary true. Both frontend/.env and backend/.env were absent. No MongoDB configuration was changed and no other exercise was edited.

| Required Sprint metric | Actual evidence this task | Remaining status |
| --- | --- | --- |
| Exactly 1 active WebSocket across 10 messages in the same room | 10 approved App/tool sends retain exactly 1 active mock Pusher client; no extra clients during those sends; publisher mock emits 10 distinct messages | Real socket count/ID and live delivery Not Verified |
| Interactive approval for agent-initiated messages | App/tool Approve and Cancel/missing-capability cases pass with explicit dialog/client mocks | Native agent/client and actual human approval Not Verified |
| WCAG 2.2 and polite announcements | App integration asserts aria-live=polite; existing keyboard tests pass; prior styling-task measurements remain recorded above | Screen-reader behavior and full WCAG conformance Not Verified |

**Verified Manual Fix / Status:** No production fix was needed in this task. Tests and documentation are agent-authored; student manual verification is **Not Verified**. No Computer Use, Chrome DevTools operation or browser automation was performed for this Sprint task. Prior browser observations in this document remain historical evidence from earlier tasks, not new Sprint results.

README now gives configuration/run instructions and a user-operated checklist for one real Pusher socket across exactly 10 messages, native agent approval/cancellation, cleanup and accessibility. It explicitly explains that the current WebMCP draft has no requestUserInteraction capability: a client without the historically proposed execution-client method must cancel. Neither injected browser APIs nor direct console callbacks count as native human-in-the-loop verification. The live metrics cannot honestly be marked verified until the environment and actual observations are available.

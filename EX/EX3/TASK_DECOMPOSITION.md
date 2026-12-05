# EX3 Task Decomposition

## Preparation — completed

- Reuse the reviewed EX2 Firebase Modular sign-in, room hook, messaging UI/API, Message model and Change Stream publisher as local EX3 files.
- Keep dependencies, lockfile, tests and environment templates inside EX3. Use lab05_ex3 and backend port 3003; no EX2 runtime imports or credentials are copied.
- Run inherited tests/build and confirm database isolation. Record real failures during development in AI_FAILURE_AUDIT.md.

Preparation completed with 16 frontend tests, 15 backend tests, build and syntax checks passing in EX3. Tests use lab05_ex3. Real services remain Not Verified pending credentials and a Replica Set; MongoDB configuration was not changed.

## Exercise 3.1 — implemented; native browser verification pending

1. Implemented the player query contract with frozen, clearly illustrative FPS/handcam metadata and copied results.
2. Checked official API documentation: current WebMCP uses document.modelContext, inputSchema, annotations.readOnlyHint and AbortSignal cleanup instead of the slide's navigator/parameters/unregisterTool syntax. README documents the differences.
3. Added useEvidenceMcp and mounted searchEvidenceClips in App. Registration is feature-detected and current data comes through a ref without re-registering on rerenders.
4. Passed seven new hook/query tests (23 total frontend tests) and build. Chrome 138 lacks native WebMCP; unsupported behavior was checked on the real EX3 page. Native registration/invocation/removal remain Not Verified. No fake production API is installed.

## Exercise 3.2 — implementation complete; native/manual verification pending

1. Implemented sendSupportMessage roomId/message validation and reuse of messageRequest/Firebase-protected messaging API. The signed-in user's tool is removed on sign-out/unmount.
2. Implemented capability-checked client.requestUserInteraction(callback), matching the historical official proposal. One native confirm shows the captured destination/text; sending requires explicit approval and successful interaction completion. The current draft lacks this method, so clients without it cancel without requests. No fake API/fallback bypass is installed.
3. Added frontend/public/llms.txt with actual tool/REST/event schemas, authentication/consent boundaries and agent policies. It explicitly documents absent rate limiting and real payload constraints, with no fabricated quota/filter.
4. Added Tailwind CSS/Vite plugin, ChatRoom CSS Modules and lucide-react icons while keeping the existing layout/palette. No styled-components/phosphor-react existed to replace. Made the log explicitly polite and keyboard-focusable with visible focus; retained accessible text buttons.
5. Passed Approve/Cancel and eight additional consent/lifecycle/error tests (33 total frontend tests), plus build. Native interaction and real authenticated writes remain Not Verified; tests use explicit mocks.
6. Latest styling/accessibility checks pass 34 frontend tests and build. Chrome setup-state checks at 320/768/1440px widths found no overflow and 44px buttons. Tab focused the log with a 3px visible outline. llms.txt returned 200 text/plain and was preserved in the build. Full screen-reader/native/live-service verification remains Not Verified.

## Sprint 3 — integration checked; native/manual metrics pending

1. Reviewed existing App → Firebase state → sendSupportMessage → authenticated API → insert publisher → useRealtimeRoom → ChatRoom wiring. Added a full App integration test under StrictMode using explicit SDK/HTTP/dialog mocks; no production defect requiring a patch was found.
2. Passed exactly 10 approved agent messages with one active mocked Pusher client and no additional client creation during sends. A publisher test checks 10 distinct inserts/duplicate replays produce 10 broadcasts. Real Network WS inspection remains Not Verified; README provides user-operated steps and separates Vite/StrictMode sockets.
3. Integration checks confirm aria-live="polite" and mocked Approve/Cancel behavior, including no POST on unavailable interaction. Existing keyboard tests pass. Native approval, screen-reader output and full WCAG 2.2 conformance remain Not Verified.
4. Passed 36 frontend tests, 16 backend tests, build and backend syntax checks. Local MongoDB still reports setName null; Firebase/Pusher .env files are absent. No Computer Use/browser automation was used for this Sprint task. README is shortened around setup and a manual metric checklist; audit records actual evidence.

Use Contract → Fail Test → Implement → Refactor for each assigned task. The current integration already satisfied the new automated tests, so no failing implementation or production refactor was manufactured. Native/service metrics and complete manual accessibility checks still require the user's configured environment and observations.

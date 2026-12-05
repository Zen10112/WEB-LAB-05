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

## Sprint 3 — integrated workspace (pending)

1. Integrate the read-only and consent-gated tools with the reused Firebase/Pusher/Change Stream chat.
2. Verify exactly one active Pusher application WebSocket across 10 messages in the same room using real Chrome Network WS inspection; distinguish Vite HMR and StrictMode's disposed development connection.
3. Check keyboard interaction, focus, labels and aria-live="polite" against the WCAG 2.2 requirements. Test actual human approval for agent-initiated messages.
4. Run tests/build, document real service results and update the audit. Live service/agent behavior stays Not Verified until actually checked.

Use Contract → Fail Test → Implement → Refactor for each assigned task. Exercises 3.1/3.2 implementation is present with native API limitations documented. Sprint 3 live integration/verification and complete manual accessibility checks remain pending.

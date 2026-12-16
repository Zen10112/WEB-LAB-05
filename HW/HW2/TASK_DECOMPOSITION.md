# HW2 Task Decomposition — Agentic WebMCP Evidence & Chat Copilot

## Scope & Boundaries
- Independent React 19 + Vite 8 project in `HW/HW2`, zero dependencies on other folders (`HW1`, `EX/`).
- Uses `zod` for strict `inputSchema` validation on mutating WebMCP tools and `Vitest` + Testing Library for automated verification.
- Workflow per task: **Contract → Fail Test → Implement → Refactor**.

## Core Technical Contracts (W3C WebMCP 2026 & Slide 27)
- **3 Typed WebMCP Tools (Imperative API)**:
  1. `queryEvidenceTelemetry` (`readOnlyHint: true`): returns `fps` stability, `verticalRecoilDeg`, and `desyncOffsetMs` telemetry metrics.
  2. `compareBanTimeline` (`readOnlyHint: true`): compares official server ban log timestamps against 60fps handcam POV proof (`deltaMs`, flags, observations).
  3. `draftCommunityAppeal` (`readOnlyHint: false`): mutating tool validated strictly with Zod/JSON `inputSchema` before execution.
- **Lifecycle & Fallback Guard**:
  - Register tools inside `useEffect`, call `unregisterTool()` for every tool on unmount, and guard with `'modelContext' in navigator`.
- **Agentic Safety**:
  - Human-in-the-loop consent gate: `await client.requestUserInteraction(...)` on every write action before mutating state (zero silent mutations).
  - Prompt-injection defense & input sanitization against untrusted chat streams.
- **Agent Discovery & Policy**:
  - `/public/llms.txt` machine-readable tool/app directory and strict `/public/robots.txt`.

## Planned Tasks
1. **Task 0 — Project Initialization (Current)**: Scaffold independent `HW/HW2` React + Vite project, install `zod` & test deps, create illustrative telemetry and ban timeline datasets, and write `TASK_DECOMPOSITION.md`.
2. **Task 1 — Read-Only WebMCP Tools (`queryEvidenceTelemetry`, `compareBanTimeline`)**: Implement tool registration hook with `'modelContext' in navigator` guard, `unregisterTool()` cleanup, and unit tests.
3. **Task 2 — Mutating Tool (`draftCommunityAppeal`) with Zod & Consent Gate**: Add strict Zod validation, `client.requestUserInteraction()` consent gate, prompt-injection/input sanitization, and zero-silent-mutation tests.
4. **Task 3 — Dual-Interface Human & Agent UI**: Build human-facing evidence/timeline viewer, community appeal & chat copilot interface, and live WebMCP tool status/log panel.
5. **Task 4 — Agent Discovery (`/public/llms.txt`, `/public/robots.txt`) & Final Verification**: Deploy discovery directives, verify build/tests, and complete `README.md` and `AI_FAILURE_AUDIT.md`.

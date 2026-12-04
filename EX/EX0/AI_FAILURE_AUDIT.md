# EX0 AI Failure Audit

## Current record

Actual AI failures observed during EX0 scaffold initialization, planning, state management, ThemeToggle, pagination, and responsive layout development so far — 0.

The intentional scaffold existence check failed because package.json was absent in the empty EX0 folder. This is expected Contract → Fail Test evidence and is excluded from the AI failure count. Full dashboard verification remains pending.

The npm registry required network permission in this environment. Environment access restrictions are setup constraints and are excluded from the AI failure count.

## Exercise 0.1 verification evidence

The agent ran `npm test` before implementing the reducer. It exited with code 1 and reported `ERR_MODULE_NOT_FOUND` for `src/state/appReducer.js`. This intentional TDD failure is excluded from AI failures.

After implementation, `npm test` passed 8 tests with 0 failures, and `npm run build` passed. Frozen state/action tests cover reducer immutability. Source review confirms that the reducer contains only state calculations and that AppProvider nests state and dispatch providers as required. These are agent-run checks.

Legacy React 3/6 source was unavailable in EX0. The slide's historical bugs were not reproduced or counted as AI failures. Provider interactions were subsequently tested in the theme task. Profiler verification remains pending.

No observed AI failure requires a Hallucination Tracking, Engineering Analysis, or Verified Manual Fix entry for this task. The entry format below applies when a real failure occurs.

## ThemeToggle verification evidence

Before implementation, the agent ran npm test. The 8 reducer tests passed and the DOM suite failed to resolve the missing ThemeToggle.jsx import. This is intentional TDD evidence and is excluded from AI failures.

After implementation, npm test passed all 13 tests and npm run build passed. DOM tests exercised correct theme synchronization, keyboard controls, active tab changes, render isolation under test-only parent page changes, and reducer purity checks for DOM, storage, and fetch. Real Chrome confirmed focus-visible with a 3px outline in both themes and Enter/Space theme switching. React DevTools Profiler has not been used.

The first local preview ran inside the sandbox and was unreachable from the browser. Restarting the same Vite command with network permission made it accessible. This was an environment constraint. No application code correction was needed.

No actual AI defect was observed in this task. Hallucination Tracking, Engineering Analysis, and Verified Manual Fix entries remain available for actual future failures.

## Pagination verification evidence

Before implementation, the agent ran npm test. The existing 13 tests passed. The pagination suite failed because EvidenceDashboard.jsx did not exist. This expected TDD failure is excluded from AI failures.

After implementation, npm test passed 31 tests with 0 failures, including 18 pagination cases. npm run build also passed. Tests cover slices, total pages, first/last/empty states, out-of-range page inputs, dataset and pageSize changes, stable keys, and App theme/render isolation. Source review confirmed that pagination has no useEffect and only page is stored in state. Verification was agent-run with Node and jsdom. Browser pagination and React DevTools Profiler checks remain pending.

Legacy React 8 source was unavailable. Historical slide bugs were neither reproduced nor counted. No actual AI failure was observed during this task, so no fabricated fix entry is included.

## Responsive layout verification evidence

Before styling, the Chrome contract check returned false with gridDisplay block, containerType normal, and shellMinHeight 0px. This was expected missing functionality before implementation and is excluded from AI failures.

After styling, Chrome confirmed inline-size containment, grid layout, and shell minimum height matching the viewport. Checks covered 320, 375, 768, and 1440px viewports with no horizontal overflow, independent container widths producing 1/2/3 columns, long-title wrapping, text enlargement, control dimensions, keyboard focus, and color contrast. npm test passed 31 tests, npm run build passed, and git diff --check passed. README.md records observed measurements and verification limits.

No legacy React 7 source or 800px container was present. No actual AI failure was observed in this task. Physical device behavior, other browser engines, actual browser zoom, forced-colors mode, and React DevTools Profiler remain unverified.

## Recording rules

Capture evidence when an actual AI failure occurs. Aim for approximately three representative failures if available and report the actual number. Never fabricate errors, logs, test results, or deliberate defects. Instructor-injected bugs and intentional TDD failures are excluded.

## Entry format for future observed failures

Create an entry only after a real failure has been observed. Preserve the following information for each entry.

### Hallucination Tracking

- Task and affected file or component.
- Actual incorrect AI assumption, generated code, or claim.
- Discovery steps and exact observed evidence, including command output or a reproducible UI observation.

### Engineering Analysis

- Root cause and relevant Code Contract.
- Observed impact and affected inputs or interactions.

### Verified Manual Fix

- Concrete manual correction and changed code.
- Actual verification command or manual steps and observed result.
- Verification author and status. An agent-run check must be attributed to the agent. Human manual verification must await actual human evidence.

Pending fixes or verification remain explicitly pending. Do not describe a proposed fix as verified.

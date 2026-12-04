# EX0 AI Failure Audit

## Current record

Actual AI failures observed during EX0 development so far — 2.

## Failure 1 — Incompatible lint dependency selection

### Hallucination Tracking

During Sprint 1 integration, the agent assumed that installing the current ESLint and React lint plugin together would resolve compatible versions.

The actual command was `npm install -D eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react globals --fetch-retries=0 --fetch-timeout=30000`. It exited with code 1. Observed npm output included the following lines.

```text
npm error code ERESOLVE
npm error Found: eslint@10.16.0
npm error Conflicting peer dependency: eslint@9.39.5
npm error peer eslint@"^3 || ^4 || ^5 || ^6 || ^7 || ^8 || ^9.7" from eslint-plugin-react@7.37.5
```

### Engineering Analysis

The agent chose unqualified current versions before checking the plugin's supported ESLint major. The React plugin did not accept ESLint 10. Dependency installation stopped, blocking the requested lint verification. This was a tooling compatibility mistake.

### Verified Manual Fix

The agent first tried ESLint 9, which installed but reported that the version was unsupported. The final correction uses ESLint 10 with @eslint/js 10 and eslint-plugin-react-hooks, whose installed peer metadata explicitly accepts ESLint 10. The unnecessary eslint-plugin-react dependency was removed. ESLint's unused-variable rule allows PascalCase JSX bindings.

Agent verification completed successfully with npm run lint, npm test (35 tests), npm run build, and npm ls --depth=0. The final installed list contains ESLint 10.16.0 and no eslint-plugin-react. No human manual verification has been supplied.

## Failure 2 — Clean install attempted while Vite held a native module

### Hallucination Tracking

During standalone-install verification, the agent ran npm ci while its own Vite preview was still running on Windows. The agent assumed the dependency tree could be replaced while the server was active.

The actual command was `npm ci --fetch-retries=0 --fetch-timeout=30000`. It exited with code 1. Observed output included the following lines.

```text
npm error code EPERM
npm error syscall unlink
npm error path C:\Users\PC\Documents\WEB-LAB05\EX\EX0\node_modules\@rolldown\binding-win32-x64-msvc\rolldown-binding.win32-x64-msvc.node
```

### Engineering Analysis

The running Vite process had loaded the Rolldown native binding. Windows prevented npm from unlinking the file. The failed clean install interrupted dependency replacement and required recovery before final checks. The agent should have stopped its own server before npm ci.

### Verified Manual Fix

The agent stopped its owned Vite process, then reran npm ci with the same options. Installation succeeded, adding 200 packages and auditing 201 packages with 0 vulnerabilities. npm run lint passed, npm test passed all 35 tests, and npm run build passed. Recovery was verified by the agent. No human manual verification has been supplied.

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

## Sprint 1 integration verification evidence

The new dashboard test suite first failed to resolve the missing DashboardLayout.jsx. Existing tests passed. This was the intentional TDD stage and is excluded from AI failures.

Final clean-install verification passed npm ci, lint, 35 tests, and build. Tests cover the pure reducer and frozen inputs, both contexts, theme synchronization, selected archive sections, keyboard navigation, page resets, boundaries, stable card keys, and ThemeToggle render isolation through App. Chrome checked the integrated layout at 320, 375, 768, and 1440px with no overflow and all controls at least 44 × 44px. Browser checks confirmed section switching, theme preservation, final-page controls, navigation landmarks, and visible focus.

React DevTools Profiler status is **Not Verified**. The inspected browser exposed a DevTools hook with zero registered renderers, and no usable Profiler panel/recording was obtained through the available automation. Automated render spies passed. They do not provide a React DevTools Profiler recording. README.md contains the manual verification procedure.

The agent inspected six actual Git commits, five affecting EX0. The minimum two-commit requirement is satisfied by existing history. No commit was created during Sprint 1 integration.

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

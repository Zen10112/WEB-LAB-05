# EX0 AI Failure Audit

## Current record

Actual AI failures observed during EX0 scaffold initialization, planning, and Exercise 0.1 state management so far — 0.

The intentional scaffold existence check failed because package.json was absent in the empty EX0 folder. This is expected Contract → Fail Test evidence and is excluded from the AI failure count. Feature tests and manual feature verification are pending.

The npm registry required network permission in this environment. Environment access restrictions are setup constraints and are excluded from the AI failure count.

## Exercise 0.1 verification evidence

The agent ran `npm test` before implementing the reducer. It exited with code 1 and reported `ERR_MODULE_NOT_FOUND` for `src/state/appReducer.js`. This intentional TDD failure is excluded from AI failures.

After implementation, `npm test` passed 8 tests with 0 failures, and `npm run build` passed. Frozen state/action tests cover reducer immutability. Source review confirms that the reducer contains only state calculations and that AppProvider nests state and dispatch providers as required. These are agent-run checks.

Legacy React 3/6 source was unavailable in EX0. The slide's historical bugs were not reproduced or counted as AI failures. Provider consumer interactions and Profiler verification remain pending.

No observed AI failure requires a Hallucination Tracking, Engineering Analysis, or Verified Manual Fix entry for this task. The entry format below applies when a real failure occurs.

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

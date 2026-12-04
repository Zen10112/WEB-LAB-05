# EX0 AI Failure Audit

## Current record

Actual AI failures observed during EX0 scaffold initialization and planning so far — 0.

The intentional scaffold existence check failed because package.json was absent in the empty EX0 folder. This is expected Contract → Fail Test evidence and is excluded from the AI failure count. Feature tests and manual feature verification are pending.

The npm registry required network permission in this environment. Environment access restrictions are setup constraints and are excluded from the AI failure count.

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

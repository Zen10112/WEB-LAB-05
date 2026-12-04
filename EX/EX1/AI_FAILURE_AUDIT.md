# EX1 AI Failure Audit

## Current record

No verified AI-generated failures were identified during scaffold initialization and planning so far.

The pre-implementation scaffold check intentionally failed because EX1 had no package.json. This is expected Contract → Fail Test evidence and is excluded from AI failures. No legacy code was supplied, and the slide's historical bugs are excluded from the count.

## Recording requirements

For each actual failure, record Failure ID, Title, Affected File, Original AI-Generated Snippet, Evidence, Engineering Analysis, Root Cause, Corrected Production Code, Verification Method, Verification Result, and Status.

Hallucination Tracking must preserve real generated snippets and observed evidence. Engineering Analysis must explain cause and impact. Verified Manual Fix must distinguish the agent's correction and checks from student manual verification.

Use Detected & Fixed, Detected & Unresolved, Not Detected, Not Applicable, or Not Verified according to actual evidence. Record all genuine failures. Aim for around three representative examples if available, without manufacturing errors or logs. Intentional TDD failures and instructor-injected bugs are excluded.

## Verification limits

Feature tests, real media lifecycle, measured 60fps performance, MongoDB counter atomicity, concurrent requests, and student manual verification remain Not Verified.

Agent-run initialization checks passed dependency installation, frontend build, backend syntax validation, an ephemeral Express HTTP check with the expected 404, and a read-only Mongoose connection/ping to lab05_ex1. README.md records the exact scope of these checks. No feature result is inferred from scaffold verification.

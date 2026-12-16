# HW2 — AI Failure Audit

**Scope**: `HW/HW2` (Agentic WebMCP Evidence & Chat Copilot — React 19 + Vite 8 + Zod + W3C WebMCP Imperative API).  
**Total Real AI Failures Recorded**: 2 (excluding intentional TDD Red-stage test failures; no additional failures were fabricated).

---

## Contract Audit Checklist

| Area | Audited Files | Status | Notes |
| --- | --- | --- | --- |
| 3 WebMCP tools & `readOnlyHint` | `src/webmcp/useWebMcpTools.js` | Pass | `queryEvidenceTelemetry` (`true`), `compareBanTimeline` (`true`), `draftCommunityAppeal` (`false`). |
| Zod & JSON `inputSchema` validation | `src/webmcp/toolSchemas.js` | Pass | Strict Zod `.strict()` + matching JSON Schema (`additionalProperties: false`) enforced before consent/execution. |
| `unregisterTool()` cleanup | `src/webmcp/useWebMcpTools.js` | Pass (fixed HW2-AI-002) | Unregisters each registered tool safely with per-tool `try/catch` and `isMounted` guard. |
| Fallback guard (`'modelContext' in navigator`) | `src/webmcp/useWebMcpTools.js` | Pass | Reports `unsupported` cleanly without crashing or faking a polyfill. |
| HITL consent gate (`client.requestUserInteraction`) | `src/webmcp/useWebMcpTools.js`, `safety.js` | Pass (fixed HW2-AI-001) | Fail-closed object evaluation; zero silent mutations when missing, rejected, or ambiguous. |
| Input sanitization & prompt-injection boundaries | `src/webmcp/safety.js`, `AppealChatPanel.jsx` | Pass | Strips raw HTML/control chars, blocks prompt-injection directives, wraps untrusted text in `<UNTRUSTED_CHAT_DATA>`. |
| `public/llms.txt` & `public/robots.txt` | `public/llms.txt`, `public/robots.txt` | Pass | Matches implemented tools/policies with zero unimplemented claims; emitted into `dist/`. |

---

## HW2-AI-001 — Fail-Open Consent Evaluation in `isConsentApproved`

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: When implementing the Human-in-the-Loop consent parser `isConsentApproved(result)` in `src/webmcp/safety.js`, the AI wrote a denylist that only rejected explicit negative values (`false`, `null`, `{ approved: false }`, `{ confirmed: false }`, or `status` in `['cancelled', 'canceled', 'rejected', 'denied']`) and returned `true` for all other objects.
- **Detection & Actual Evidence**: Detected during code audit of `src/webmcp/safety.js` (lines 40–54).
- **Original Broken Snippet**:
  ```js
  export function isConsentApproved(result) {
    if (result === false || result === null) return false;
    if (typeof result === 'object') {
      if (result.approved === false || result.confirmed === false) return false;
      if (
        typeof result.status === 'string' &&
        ['cancelled', 'canceled', 'rejected', 'denied'].includes(
          result.status.toLowerCase(),
        )
      ) {
        return false;
      }
    }
    return true;
  }
  ```

### 2. Engineering Analysis
- **Root Cause**: Using a denylist instead of an allowlist caused ambiguous or unexpected host return values such as `{}`, `{ status: 'timeout' }`, `{ status: 'dismissed' }`, or non-boolean primitives to evaluate as approved.
- **Contract Violated**: HW2 Agentic Safety requirement — *Zero Silent Mutations* (`client.requestUserInteraction()` must clearly authorize every write action before mutating state).
- **Impact**: If a browser WebMCP host returned a timeout/dismissed/empty object instead of rejecting the promise, `draftCommunityAppeal` would silently commit a mutation without explicit user approval.

### 3. Verified Manual Fix
- **Applied Correction**: Changed `isConsentApproved` to fail closed on objects, requiring explicit approval (`approved === true`, `confirmed === true`, or `status` in `['approved', 'confirmed', 'ok']`), while still supporting void-resolving (`undefined`) and `true` promise hosts per Slide 27:
  ```js
  export function isConsentApproved(result) {
    if (result === true || result === undefined) return true;
    if (result && typeof result === 'object') {
      if (result.approved === true || result.confirmed === true) return true;
      if (
        typeof result.status === 'string' &&
        ['approved', 'confirmed', 'ok'].includes(result.status.toLowerCase())
      ) {
        return true;
      }
    }
    return false;
  }
  ```
- **Verification**: Added unit test cases in `src/webmcp/safety.test.js` asserting `isConsentApproved({ status: 'timeout' }) === false` and `isConsentApproved({}) === false`. Agent ran `npm test` (9/9 pass) and `npm run build` (`vite build` pass in 332ms).

---

## HW2-AI-002 — Missing Post-Unmount Consent Guard & Non-Resilient Cleanup Loop

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: In `src/webmcp/useWebMcpTools.js`, `draftCommunityAppeal` awaited `client.requestUserInteraction(...)` and immediately invoked `onDraftAppealRef.current?.(payload)` without checking whether the React component had unmounted during the async consent prompt. Additionally, the `useEffect` cleanup looped over a static `TOOL_NAMES` array without guarding individual `unregisterTool` calls.
- **Detection & Actual Evidence**: Detected during lifecycle audit of `src/webmcp/useWebMcpTools.js` (lines 165–233).
- **Original Broken Snippet**:
  ```js
  return () => {
    if (typeof modelContext.unregisterTool === 'function') {
      for (const name of TOOL_NAMES) {
        modelContext.unregisterTool(name);
      }
    }
  };
  ```

### 2. Engineering Analysis
- **Root Cause**: Asynchronous user-consent prompts can outlive component mount lifetime; without an `isMounted` guard, state mutation callbacks can fire after unmount. Furthermore, iterating over a static list without per-tool error isolation means an exception from one `unregisterTool` call would abort cleanup for remaining tools (causing ghost tool leaks).
- **Contract Violated**: Slide 27 Lifecycle Cleanup Contract (*zero ghost tool leaks*) & Project Rule #07 (cleanup/memory safety).
- **Impact**: Risk of stale post-unmount mutations and incomplete tool unregistration if a host throws on one tool name.

### 3. Verified Manual Fix
- **Applied Correction**:
  - Added `let isMounted = true` in the registration `useEffect` (set to `false` on cleanup) and aborted `draftCommunityAppeal` with `{ ok: false, cancelled: true, error: 'Component unmounted before consent completed.' }` if `!isMounted` after awaiting `requestUserInteraction`.
  - Iterated over the actually `registered` tool array with per-tool `try/catch` in cleanup and removed the unused `TOOL_NAMES` constant.
- **Verification**:
  - `npm test` (Vitest): **9/9 pass** (`safety.test.js` 4/4, `useWebMcpTools.test.jsx` 2/2, `App.test.jsx` 3/3).
  - `npm run build` (Vite 8): **pass** (332ms).
  - **Student Manual Checks Pending**: Live browser test with an actual WebMCP-capable agent runtime and manual visual/keyboard verification.

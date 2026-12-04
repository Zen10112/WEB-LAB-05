# EX1 AI Failure Audit

## Current record

Three verified AI-generated failures were observed during the layout task. One affected production CSS and two affected development tooling. All were corrected and checked by the agent. Student manual verification remains Not Verified.

## EX1-AI-001 — Incorrect nested npm argument forwarding

- **Affected File** — Development command only. The repository's existing scripts were valid.
- **Original AI-Generated Snippet** — `npm run dev:frontend -- --host 127.0.0.1`.
- **Evidence** — Actual output included `npm warn Unknown cli config "--host"` and the nested command `vite 127.0.0.1`. The host value became a Vite root argument.
- **Engineering Analysis / Root Cause** — The agent assumed an extra argument separator would cross both nested npm run invocations. The command started Vite with the wrong root argument, invalidating that preview invocation.
- **Corrected Production Code** — Not Applicable. The agent stopped the owned process and used `npm run dev --workspace frontend -- --host 127.0.0.1` directly.
- **Verification Method** — Check startup output and navigate Chrome to the printed URL.
- **Verification Result** — Vite printed `vite --host 127.0.0.1` and served the real EX1 page at http://127.0.0.1:5173/.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

## EX1-AI-002 — Poster-writing payload exceeded the tool review limit

- **Affected File** — Intended output frontend/public/media/keyboard-demo.jpg. The rejected write made no file change.
- **Original AI-Generated Snippet** — The poster-generation code used `canvas.width=960; canvas.height=540;` and `canvas.toDataURL('image/jpeg',0.85)`. The agent embedded the returned base64 in a generated Node filesystem-write tool call.
- **Evidence** — The actual tool returned `JavaScript execution exceeds the 64000-byte strict auto-review limit`.
- **Engineering Analysis / Root Cause** — The agent placed a large image payload inside executable source without considering the tool's source-size limit. Poster generation succeeded, but saving the asset was rejected.
- **Corrected Production Code** — Not Applicable. The agent extracted a 480 × 270 JPEG at quality 0.65 and saved that smaller poster. The generated base64 payload was 18,400 characters.
- **Verification Method** — Inspect the write result, open the local JPEG, and reload the ReelCard in Chrome.
- **Verification Result** — The write succeeded. Local image inspection showed the keyboard frame, and Chrome displayed it in the video element.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

## EX1-AI-003 — Fixed reel height overflowed with enlarged text

- **Affected File** — frontend/src/styles.css, .reel-card layout.
- **Original AI-Generated Snippet** — The original production declarations are reproduced below.

```css
.reel-card {
  display: grid;
  grid-template-rows: auto minmax(10rem, 1fr) auto;
  height: 100dvh;
  max-width: 70rem;
  margin-inline: auto;
  padding: 1rem;
  gap: 1rem;
  border-bottom: 1px solid #36414d;
}
```

- **Evidence** — At Chrome viewport 320 × 640 with root text set to 200%, the first card measured 640px high while its scrollHeight was 1676px. The contentFits check returned false.
- **Engineering Analysis** — Enlarged header/details text plus the minimum video track exceeded the fixed card height. Content extended beyond its reel and could overlap the next snap item.
- **Root Cause** — The agent treated viewport height as an unconditional card height instead of a minimum when content needs more space.
- **Corrected Production Code** — The actual shared height contract and corrected card/video layout are reproduced below.

```css
.reel-card,
.reels-info {
  min-height: 100dvh;
  scroll-snap-align: start;
  overflow-wrap: anywhere;
}

.reel-card {
  display: flex;
  flex-direction: column;
  max-width: 70rem;
  margin-inline: auto;
  padding: 1rem;
  gap: 1rem;
  border-bottom: 1px solid #36414d;
}

.reel-video-frame {
  position: relative;
  flex: 1 0 10rem;
  min-height: 10rem;
  min-width: 0;
  overflow: hidden;
  background: #050607;
}

.reel-video {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
```

- **Verification Method** — Repeat the same viewport/text enlargement check, inspect normal portrait/landscape sizes, and test native keyboard snapping. Run the production build.
- **Verification Result** — At 200% text, card height became 1701px and scrollHeight 1700px, with contentFits true and no horizontal overflow. At normal text size, the checked cards matched viewport height. PageDown snapped from 0 to 640px at the mobile viewport. npm run build passed.
- **Status** — Detected & Fixed by the agent. Student manual verification is Not Verified.

The Wikimedia thumbnail download was blocked with HTTP 403. This external service restriction is excluded from AI failure counts. The poster was extracted from the successfully downloaded CC0 video instead.

The pre-implementation scaffold check intentionally failed because EX1 had no package.json. This is expected Contract → Fail Test evidence and is excluded from AI failures. No legacy code was supplied, and the slide's historical bugs are excluded from the count.

## Recording requirements

For each actual failure, record Failure ID, Title, Affected File, Original AI-Generated Snippet, Evidence, Engineering Analysis, Root Cause, Corrected Production Code, Verification Method, Verification Result, and Status.

Hallucination Tracking must preserve real generated snippets and observed evidence. Engineering Analysis must explain cause and impact. Verified Manual Fix must distinguish the agent's correction and checks from student manual verification.

Use Detected & Fixed, Detected & Unresolved, Not Detected, Not Applicable, or Not Verified according to actual evidence. Record all genuine failures. Aim for around three representative examples if available, without manufacturing errors or logs. Intentional TDD failures and instructor-injected bugs are excluded.

## Verification limits

Exercise 1.1 now has agent-run feature tests and real Chrome playback observations. Measured 60fps performance, MongoDB counter atomicity, concurrent requests, physical-device coverage, and student manual verification remain Not Verified.

Agent-run initialization checks passed dependency installation, frontend build, backend syntax validation, an ephemeral Express HTTP check with the expected 404, and a read-only Mongoose connection/ping to lab05_ex1. README.md records the exact scope of these checks. No feature result is inferred from scaffold verification.

## Exercise 1.1 completion evidence

No additional verified AI-generated failure was identified in this task. The three earlier entries remain the actual failure count.

Before implementation, npm test reported six observer test failures and a missing AudioMarquee import. This was the intentional TDD stage and is excluded from failure counts. After implementation, all 7 tests passed and the production build passed. Tests cover threshold boundaries, rejected playback, offscreen pause, cleanup, obsolete callbacks, delayed play resolution, replacement lifecycles, and keyboard marquee controls.

Real Chrome playback at 375 × 812 showed paused states [false, true, true] initially, then [true, false, true] after scrolling to the second card, and [true, true, false] after rapid scrolling ended on the third. The marquee pause control produced animation-play-state paused. Reduced-motion emulation disabled animation. Agent browser checks are distinct from student manual verification, which remains Not Verified.

No legacy react-ticker or MUI v4 source was present. Native controls and CSS keyframes were implemented directly. No legacy example was counted as an AI failure.

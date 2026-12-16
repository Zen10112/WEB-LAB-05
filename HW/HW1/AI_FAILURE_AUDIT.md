# HW1 — AI Failure Audit

**Scope**: `HW/HW1` (`#JusticeForHimassTanVuu` Telemetry Reels Platform — React 19 + Vite 8 + Express 5 + Mongoose 8 + MongoDB Local `lab05_hw1`).  
**Total Real AI Failures Recorded**: 3 (excluding intentional TDD Red-stage test failures).

---

## Contract Audit Checklist

| Area | Audited Files | Status | Notes |
| --- | --- | --- | --- |
| `IntersectionObserver` cleanup (`0.75`, `play().catch()`, `disconnect()`) | `frontend/src/components/ReelCard.jsx` | Pass (fixed HW1-AI-003) | Added `isMounted` guard for late-settling `play()` promises after unmount. |
| Marquee & `prefers-reduced-motion` (`translate3d`) | `frontend/src/styles/Reels.css`, `ReelCard.jsx` | Pass (fixed HW1-AI-002) | Added `.ticker-track [aria-hidden='true'] { display: none; }` under reduced motion. |
| Zero-effect derived filtering (`useMemo`) | `frontend/src/App.jsx`, `FilterBar.jsx` | Pass | `filteredReels` derived purely via `useMemo([reels, playerTag, tournamentStage])`; zero secondary `useEffect`. |
| `AbortController` cancellation | `frontend/src/App.jsx`, `api/reels.js` | Pass | Aborts previous request on filter change and unmount; ignores `AbortError`. |
| Unique index `E11000` / HTTP `409` | `backend/src/models/AppealSignature.js`, `routes/reels.js` | Pass | Compound unique index `{ reelId: 1, voterHash: 1 }`; `E11000` returns HTTP `409`. |
| Atomic `$inc` endorsement | `backend/src/models/EvidenceReel.js`, `routes/reels.js` | Pass | `findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`; zero read-modify-write. |
| WCAG 2.2 AA controls & stable `_id` keys | `ReelCard.jsx`, `ReelsFeed.jsx`, `FilterBar.jsx`, `Reels.css` | Pass (automated) | Semantic `<button>`, `aria-pressed`, `aria-label`, `>= 44x44px`, `:focus-visible`, `key={reel._id}`. Real-browser audit pending manual check. |

---

## HW1-AI-001 — Unscoped Telemetry Query in `ReelCard.test.jsx`

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: When generating the unit test for the Recoil Telemetry HUD in `frontend/src/components/ReelCard.test.jsx`, the AI assumed `/60\s*fps/i` would match only a single HUD badge node and called `screen.getByText(/60\s*fps/i)` globally.
- **Detection & Actual Evidence**: Running `npm test` (Vitest) after implementing `ReelCard.jsx` failed with:
  ```text
  TestingLibraryElementError: Found multiple elements with the text: /60\s*fps/i
  - <span class="hud-badge">60 FPS</span>
  - <h2 class="reel-title">Himass 60fps Handcam POV — Erangel Bridge Spray Audit</h2>
  - <span>#JusticeForHimassTanVuu • Himass (Group Stage) • 60 FPS • ...</span>
  - <span aria-hidden="true">#JusticeForHimassTanVuu • Himass (Group Stage) • 60 FPS • ...</span>
  ```
- **Original Broken Snippet**:
  ```jsx
  expect(screen.getByText(/60\s*fps/i)).toBeTruthy();
  expect(screen.getByText(/1\.42°/)).toBeTruthy();
  expect(screen.getByText(/\+?4\s*ms/i)).toBeTruthy();
  ```

### 2. Engineering Analysis
- **Root Cause**: The test queried the entire document instead of scoping assertions to the Telemetry HUD container (`aria-label="Recoil telemetry HUD"`), while `ReelCard` intentionally displays the frame rate in the HUD badge, reel title, and marquee ticker.
- **Impact**: False test failure and weak assertion precision (an unscoped query could pass even if the HUD overlay itself omitted `fps` while the title contained it).

### 3. Verified Manual Fix
- **Applied Correction**: Scoped HUD assertions using `within(screen.getByLabelText('Recoil telemetry HUD'))`:
  ```jsx
  const hud = screen.getByLabelText('Recoil telemetry HUD');
  expect(within(hud).getByText(/60\s*fps/i)).toBeTruthy();
  expect(within(hud).getByText(/1\.42°/)).toBeTruthy();
  expect(within(hud).getByText(/\+?4\s*ms/i)).toBeTruthy();
  ```
- **Verification**: Agent re-ran `npm test` in `HW/HW1` -> `ReelCard.test.jsx` 4/4 passed.

---

## HW1-AI-002 — Duplicate Marquee Text Visible Under `prefers-reduced-motion: reduce`

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**: To achieve a seamless `-50%` CSS marquee loop in `ReelCard.jsx`, the AI rendered two identical `<span>` elements inside `.ticker-track` (the second marked `aria-hidden="true"`). In `frontend/src/styles/Reels.css`, the AI disabled animation and switched `.ticker-track` to `white-space: normal` inside `@media (prefers-reduced-motion: reduce)` without hiding the duplicate `<span>`.
- **Detection & Actual Evidence**: Identified during direct code audit of `ReelCard.jsx` (lines 130–135) and `Reels.css` (lines 254–260).
- **Original Broken Snippet**:
  ```css
  @media (prefers-reduced-motion: reduce) {
    .ticker-track {
      animation: none;
      transform: none;
      white-space: normal;
    }
  }
  ```

### 2. Engineering Analysis
- **Root Cause**: `aria-hidden="true"` hides the duplicate span from assistive technology only; it remains visually rendered in the DOM. When `animation: none` and `white-space: normal` take effect under reduced motion, both copies appear visibly on screen.
- **Contract Violated**: Slide 24 WCAG 2.2 AA Motion Safeguard (`@media (prefers-reduced-motion: reduce)` must terminate animation and present a clean static layout).
- **Impact**: Users with reduced-motion preferences see duplicated telemetry ticker text wrapping inside the overlay.

### 3. Verified Manual Fix
- **Applied Correction**: Added a rule hiding the visual duplicate under reduced motion in `frontend/src/styles/Reels.css`:
  ```css
  @media (prefers-reduced-motion: reduce) {
    .ticker-track {
      animation: none;
      transform: none;
      white-space: normal;
    }

    .ticker-track [aria-hidden='true'] {
      display: none;
    }
  }
  ```
- **Verification**: Agent verified with `npm test` (7/7 pass) and `npm run build` (`vite build` succeeded in 246ms). Visual confirmation with OS/browser `prefers-reduced-motion: reduce` enabled remains pending student manual browser verification.

---

## HW1-AI-003 — Post-Unmount `play()` State Update & Same-Tick Double-Submit Guard Gap

### 1. Hallucination Tracking
- **AI Error / Wrong Assumption**:
  1. In `frontend/src/components/ReelCard.jsx`, the `IntersectionObserver` effect guarded `isVisible` on `play().then(...)` but called `setMuted(true); setIsPlaying(false);` inside `.catch(...)` without checking whether the component was still mounted.
  2. In `frontend/src/App.jsx`, `handleEndorse` checked `if (pendingIds.has(reelId)) return;` against React state in a `useCallback` closure instead of a synchronous ref.
- **Detection & Actual Evidence**: Identified during final code contract audit of `ReelCard.jsx` (lines 22–66) and `App.jsx` (lines 61–122).
- **Original Broken Snippets**:
  ```jsx
  // ReelCard.jsx
  .catch((err) => {
    console.debug('Autoplay blocked', err);
    setMuted(true);
    setIsPlaying(false);
  });

  // App.jsx
  const handleEndorse = useCallback(async (reelId) => {
    if (pendingIds.has(reelId)) return;
    ...
  }, [pendingIds]);
  ```

### 2. Engineering Analysis
- **Root Cause**: React state updates are asynchronous. If a card unmounts while `video.play()` is still pending and subsequently rejects, state setters run on an unmounted component. Similarly, two rapid clicks on Endorse in the same render tick read the same `pendingIds` closure before React re-renders, allowing a second client request to fire before the button disables (though the backend unique index still prevents duplicate DB increments).
- **Contract Violated**: Project Rules #06 (async race prevention / duplicate action guard) & #07 (lifecycle cleanup).
- **Impact**: Potential post-unmount state calls during rapid filter switches and unnecessary duplicate client `PATCH` traffic on rapid double-clicks.

### 3. Verified Manual Fix
- **Applied Correction**:
  - Added an `isMounted` lifecycle flag inside `ReelCard.jsx`'s `IntersectionObserver` effect, cleared in the cleanup function (`isMounted = false; observer.disconnect(); videoEl?.pause();`), and checked before calling `setIsPlaying`/`setMuted` in both `.then()` and `.catch()`.
  - Replaced the state-closure check in `App.jsx` with a synchronous `pendingRef = useRef(new Set())` (`pendingRef.current.has(reelId)` / `.add(reelId)` / `.delete(reelId)` in `finally`), making `handleEndorse` stable (`[]` deps) and preventing same-tick duplicate submissions.
- **Verification**:
  - `npm run check:backend` -> pass (8 backend files).
  - `npm run test:backend` -> **8/8 pass** against local MongoDB `lab05_hw1`.
  - `npm test` -> **7/7 pass** (Vitest: 4 `ReelCard.test.jsx` + 3 `App.test.jsx`).
  - `npm run build` -> **pass** (`vite build`, 246ms).
  - **Student Manual Checks Pending**: Real-browser 60fps scrolling profile, live keyboard/screen-reader walkthrough, and visual reduced-motion inspection.

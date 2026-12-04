# Lab 5 EX0

One independent React + Vite project for Exercise 0.1 (Pure useReducer & Split Context), Exercise 0.2 (Zero-Effect Pagination & Container Queries), and Sprint 1 (#JusticeForHimassTanVuu Evidence Dashboard Shell).

## Current status

Exercises 0.1 and 0.2 are integrated into the Sprint 1 responsive dashboard shell. The archive has Reels and Documents sections, dark/light themes, and locally managed pagination. All records are clearly labeled fictional demonstration data. React DevTools Profiler status is **Not Verified**. Automated render-isolation tests pass.

The EX0 folder was empty before initialization. No legacy React 3, 6, 7, or 8 source was supplied here. The assignment's legacy bugs are acceptance criteria for later tasks. Any later supplied source must be inspected before changes.

## Run locally

Use Node.js 22.12+ or a newer compatible release and npm. Setup was performed with Node.js 26.8.2 and npm 11.19.1.

From this EX0 folder, run these commands separately.

```sh
npm ci
npm run dev
```

Production build and local preview are available through the following commands.

```sh
npm run build
npm run preview
```

Validation commands run independently from this EX0 folder.

```sh
npm run lint
npm test
```

Stop a running Vite server before running npm ci on Windows so its native dependency files can be replaced. The project uses its own package.json and lockfile and runs independently of other exercises.

The terminal prints the local server URL. All dependencies and scripts belong to EX0. Runtime dependencies are React and React DOM. Build dependencies are Vite and its React plugin.

## Files

- `src/main.jsx` mounts the app with React StrictMode.
- `src/context/AppProvider.jsx` supplies state through AppStateContext and the stable reducer dispatch through AppDispatchContext, both initialized with null defaults.
- `src/state/appReducer.js` exports initialState and the pure appReducer.
- `src/state/appReducer.test.js` tests the reducer using Node's built-in test runner.
- `src/components/ThemeToggle.jsx` is a memoized, dispatch-only native button.
- `src/components/ThemeSync.jsx` reads the theme and synchronizes the HTML dataset in an effect.
- `src/components/EvidenceDashboard.jsx` owns local page state and connects the grid and controls.
- `src/components/EvidenceGrid.jsx` calculates page count, slice offset, and visible items during render.
- `src/components/EvidenceCard.jsx` renders a sample item with a demonstration label.
- `src/components/Pagination.jsx` provides Previous, Next, and current/total page status.
- `src/data/sampleEvidence.js` supplies 20 fictional fixtures with stable IDs, comprising 13 reels and 7 documents.
- `src/components/DashboardLayout.jsx` composes the archive header, ThemeToggle, section navigation, and EvidenceDashboard.
- `src/App.jsx` composes ThemeSync and DashboardLayout.
- `src/styles.css` defines dark/light colors and a visible keyboard focus outline.
- `tests/theme.test.jsx` tests DOM synchronization, keyboard interactions, provider updates, render isolation, and reducer side effects.
- `tests/pagination.test.jsx` covers slices, counts, boundaries, changing data, stable keys, and theme isolation.
- `tests/dashboard.test.jsx` covers integrated navigation, page resets, keyboard operation, and render isolation.
- `eslint.config.js` configures JavaScript and React Hooks lint checks.
- `vitest.config.js` configures React tests in jsdom. Testing Library drives DOM and keyboard interactions.
- `vite.config.js` enables JSX through the React plugin.
- `TASK_DECOMPOSITION.md` defines the state, component contracts, task sequence, and verification plan.
- `AI_FAILURE_AUDIT.md` tracks actual AI failures and verification evidence.

## Development workflow

For each assigned feature, follow Contract → Fail Test → Implement → Refactor. Capture a meaningful failing test before implementation and verify again after changes. JSX is the required component format.

## Integrated architecture

The normal entry point has the following hierarchy.

```text
StrictMode
  AppProvider
    App
      ThemeSync
      DashboardLayout
        header
          ThemeToggle (memoized, dispatch context only)
        archive navigation
        EvidenceDashboard (keyed by activeTab, owns page)
          EvidenceGrid
            EvidenceCard (keyed by clip._id)
          Pagination
```

AppProvider nests AppStateContext.Provider around AppDispatchContext.Provider as required by the slide. Initial shared state is `{ theme: 'dark', activeTab: 'reels' }`. The pure reducer accepts TOGGLE_THEME and SET_ACTIVE_TAB actions, preserves input objects, and performs only state calculations. ThemeSync handles document.documentElement.dataset.theme in an effect depending on theme.

DashboardLayout reads shared state and dispatches section changes from native buttons with aria-pressed. Reels and Documents are the UI sections chosen for this shell. It filters demonstration records during render. EvidenceDashboard's activeTab key resets its local page to 1 on section changes. Theme changes preserve the key and page. Page updates stay within EvidenceDashboard, leaving the header outside the updating subtree. ThemeToggle reads dispatch only and uses memo to avoid parent-driven updates.

EvidenceGrid computes totalPages, startIdx, and visibleItems directly during render using the slide formulas. Its local page parameter is bounded before slicing. Empty data has one empty page. EvidenceDashboard corrects out-of-range page state with a guarded self-update when data size changes. Derived arrays and counts are calculated values. CSS handles responsiveness with inline-size containment and 36rem/60rem container breakpoints. No resize listener is needed.

## Verify ThemeToggle with React DevTools Profiler

**Status — Not Verified.** No Profiler recording was obtained in the available browser automation. A DevTools hook existed but reported zero registered renderers. The automated tests independently observed no extra ThemeToggle renders on page changes.

Install or enable the official React Developer Tools extension for the browser. It adds Components and Profiler panels to browser DevTools. [React Developer Tools documentation](https://react.dev/learn/react-developer-tools)

1. Run npm run dev from EX0 and open the printed local URL in the browser with the extension enabled.
2. Open browser DevTools and confirm that Components shows AppProvider, DashboardLayout, ThemeToggle, and EvidenceDashboard.
3. Wait for the initial render, keep Reels selected, and open the Profiler panel.
4. Start recording, click Next, click Previous, and stop recording. Keep the theme and archive section unchanged during this recording.
5. Inspect each page-change commit. EvidenceDashboard and its relevant descendants should update. ThemeToggle should have no render caused by either page change. Initial StrictMode mount renders are outside this recording.
6. Save the actual recording or screenshots and record browser/version, steps, observed result, and date. Change the status to Verified only after inspecting the recording. If ThemeToggle renders, record the observation and investigate context subscriptions, changing props, and ancestor updates.

Run a separate interaction check for theme changes and archive navigation. Confirm dark → light → dark, Documents selection with page reset, and keyboard focus through all enabled controls.

## Sprint 1 validation

Agent verification on December 4, 2026 passed npm ci, npm run lint with zero warnings, npm test with 35 tests, and npm run build after a clean dependency installation.

The dashboard tests first failed because DashboardLayout.jsx was missing. Implementation then passed all existing and new tests. Refactor review retained the existing provider and pagination boundaries and centralized archive composition in DashboardLayout.

Coverage includes reducer immutability using frozen state/actions, unknown actions, theme synchronization, active-tab updates, pagination boundaries and empty arrays, data/pageSize changes, stable card identity after reorder, and ThemeToggle render isolation in the integrated App. The test suite contains 8 Node reducer tests and 27 Vitest DOM tests.

Chrome checks of the final shell passed at 320 × 640, 375 × 812, 768 × 1024, and 1440 × 900. Grid columns were 1, 1, 2, and 3 with no horizontal overflow. All five controls measured at least 44 × 44px. Reels and Documents navigation was reachable with Tab and Enter, exposed its selected state, and retained a 3px focus outline. The page has one main landmark and two named navigation landmarks. Browser interaction confirmed that changing sections resets page while preserving theme, and the Documents final page has one card with Next disabled.

Earlier checks below record independent container resizing, long-title wrapping, enlarged text, and dark/light contrast. Physical devices, Safari/Firefox, actual browser zoom, forced-colors mode, assistive-technology testing, and React DevTools Profiler remain unverified.

## Git history checkpoint

Final review confirmed seven actual commits, including six for EX0. The minimum two atomic commits is satisfied. Representative commits are 4ea22d3 for reducer/context architecture, 6552ab7 for theme behavior, b318c44 for pagination, 494b275 for responsive styling, and d32961c for Sprint 1 integration.

Run `git log --oneline -- .` from EX0 to inspect its real history. AI_FAILURE_AUDIT.md records three actual tooling/edit-command failures and their agent-verified corrections. No verified production-code failure was identified during final review.

## Live Defense

The following steps are a student verification guide. Student execution and screenshots are **Not Verified** until actual evidence is supplied.

### Explain Split Context and render ownership

Open src/context/AppProvider.jsx and follow the hierarchy in Integrated architecture above. AppStateContext.Provider encloses AppDispatchContext.Provider. They expose state and dispatch directly. ThemeSync and DashboardLayout read state. ThemeToggle reads only dispatch and is memoized. Context separation avoids subscribing that button to state updates. Memo handles unchanged parent props. Local page state in EvidenceDashboard confines pagination updates to the grid/control subtree.

Show src/main.jsx to establish that the real entry point wraps App in AppProvider. Then show the key={activeTab} on EvidenceDashboard. Changing sections remounts the page owner at page 1, while changing theme preserves the key and page. Follow the Profiler procedure above to inspect actual page-change renders. **Profiler status remains Not Verified** until a real recording is reviewed.

### Explain and diagnose the pure reducer

Open src/state/appReducer.js and identify the two actions, object spreads, unknown-action return, and tab-payload validation. The reducer receives state/action and returns the next state. A repeated call with the same inputs produces the same values. DOM, storage, and network operations belong outside it. Point to ThemeSync's effect for the legitimate DOM synchronization.

Run npm test and identify the frozen state/action tests in src/state/appReducer.test.js and the DOM/storage/fetch checks in tests/theme.test.jsx. For an observed reducer bug, record the actual action type and payload at a breakpoint, compare expected state with the returned object, and inspect reference identity. An unknown or misspelled action returns the same reference by contract. A tab action uses activeTab as its payload property. Check whether an update mutated the input, lost the unrelated field, or returned the previous reference after changing its contents. Inspect the actual returned theme before investigating DOM synchronization. Keep any real failing output for the audit.

### Explain zero-effect pagination

Open EvidenceGrid.jsx and show its direct calculations. Thirteen reels at pageSize 6 produce totalPages 3. Page 3 has startIdx 12 and one visible card. Empty clips produce one empty page with disabled navigation. Cards use the stable clip._id key, and the reorder test verifies card identity.

Show EvidenceDashboard's single page state and guarded page correction when data shrinks. totalPages, currentPage, startIdx, and visibleItems are calculated during render. ThemeSync is the only useEffect in production source. Demonstrate Next/Previous boundaries, then change archive sections and confirm page resets without changing theme. The fixtures are immutable source data, so no clips state is needed.

### Demonstrate responsiveness and accessibility

Run the app at 320, 768, and 1440 CSS pixels and inspect overflow and grid columns. Keep the viewport fixed and resize only the evidence container in DevTools to demonstrate @container behavior. Inspect container-type inline-size and shell min-height 100dvh. Use Tab, Shift+Tab, Enter, and Space to exercise enabled controls. Check visible focus, selected section state, page status, dark/light readability, and minimum 44 × 44px button dimensions.

Earlier agent-run Chrome checks are recorded below. Physical devices, dynamic mobile browser chrome, screen readers, Safari/Firefox, forced colors, and actual browser zoom remain Not Verified.

### Persistent WebSocket through 15 messages

**Pending Implementation.** The current EX0 Code Contract contains no WebSocket feature. Persistent connection behavior and Network Inspection are **Not Verified**. No 15-message test has been performed.

Once a WebSocket implementation is assigned and available, the defense check must use the actual application connection and actual Network inspection. Observe whether the same connection remains open while 15 application messages are exchanged, record any close/reconnect events, and retain the real trace. Vite's development/HMR connection cannot establish the application requirement. This guide supplies no connection count or message result.

### Final review record

On December 4, 2026, the agent reran lint with zero warnings, all 35 tests, and build successfully. A separate check confirmed 20 unique fixture IDs. Production-source review found no new verified defect requiring a patch. AI_FAILURE_AUDIT.md contains all three verified tooling/edit-command failures with original snippets, root causes, corrections, and agent verification. Student manual verification remains Not Verified.

`npm test` runs both Node reducer tests and Vitest DOM tests. React DevTools Profiler checks remain pending. The Sprint 1 rubric requests at least two atomic commits. Propose one atomic Conventional Commit after each task for the user to execute.

## Scaffold verification

Verified by the agent on December 4, 2026.

- Before implementation, the scaffold existence check failed as expected because `package.json` was absent.
- After initialization, required scaffold files and the `vite build` script passed the existence check.
- `npm install` completed successfully and reported 0 vulnerabilities.
- `npm ls --depth=0` confirmed only the four declared direct dependencies.
- `npm run build` passed with Vite 8.4.1 and generated `dist/`.
- Git status showed the EX0 scaffold files and the pre-existing untracked root rules file. EX1, EX2, and EX3 had no reported changes.

At the scaffold stage, browser rendering, feature tests, and React DevTools Profiler verification were pending. Later checks are recorded in their respective sections. Generated `dist/` and installed `node_modules/` are ignored by Git.

## Exercise 0.1 state management

The initial state is `{ theme: 'dark', activeTab: 'reels' }`. Consumers use `useContext(AppStateContext)` for state and `useContext(AppDispatchContext)` for dispatch under AppProvider.

Supported actions follow the previously planned contract.

```js
dispatch({ type: 'TOGGLE_THEME' });
dispatch({ type: 'SET_ACTIVE_TAB', activeTab: 'evidence' });
```

The reducer toggles dark/light, preserves unrelated fields, and returns the existing state for unknown actions or missing, non-string, or blank tab payloads. Tab IDs are nonempty strings. The integrated UI provides reels and documents. Reducer code has no DOM, API, storage, or other side effects.

Verified by the agent on December 4, 2026.

- Contract → Fail Test — `npm test` initially exited with code 1 and `ERR_MODULE_NOT_FOUND` for the unimplemented `src/state/appReducer.js`.
- Implement — `npm test` passed all 8 tests covering initial state, both toggle directions, tab changes, unknown actions, invalid tab payloads, frozen state/action immutability, and deterministic results.
- Refactor review — reviewed the small reducer and provider. Their current structure required no additional refactoring.
- `npm run build` passed, including AppProvider through the normal JSX entry point.
- Source inspection found only scaffold code before this task. Legacy React 3/6 code was unavailable, so historical `class`, inverted `dataset.theme`, and reducer side-effect bugs could not be reproduced. State management was implemented directly from the contract.

At the end of the state management task, provider interaction tests, theme UI, and DOM synchronization were pending. No dependencies were added in that task. The theme task results follow below.

## Theme Toggle verification

ThemeToggle consumes only AppDispatchContext and dispatches TOGGLE_THEME. Its stable visible name is `Toggle theme`. The native button provides keyboard behavior. React.memo prevents parent-driven renders with unchanged props. ThemeSync separately consumes AppStateContext and assigns the current theme directly to document.documentElement.dataset.theme in useEffect. The effect depends only on theme. The reducer remains pure.

EvidenceDashboard owns its page state and is a sibling of ThemeToggle. Global context contains only theme and activeTab. The test-only PageHarness additionally verifies local page state in a parent of the memoized button.

Agent verification on December 4, 2026 followed Contract → Fail Test → Implement → Refactor review.

- Before implementation, `npm test` passed the 8 existing reducer tests and failed the DOM suite because ThemeToggle.jsx was missing.
- After implementation, `npm test` passed 8 reducer tests and 5 DOM tests. The latter cover initial synchronization, dark → light → dark, Tab/Enter/Space, active tab and theme preservation, parent page render isolation, and direct reducer calls leaving DOM, storage, and fetch untouched.
- The render spy recorded no additional ThemeToggle renders after two parent page changes in the test-only harness.
- `npm run build` passed. Refactor review retained the separate synchronization component and memoized dispatch-only button.
- Real Chrome checks confirmed Tab focus with `:focus-visible`, a 3px solid outline with 3px offset in both themes, and a 44px button height. Enter switched dark to light and changed the body background from rgb(17, 24, 39) to rgb(248, 250, 252). Space switched back to dark while preserving button focus.

React DevTools Profiler has not been used. Render isolation evidence comes from automated tests. Test-only dev dependencies added for the theme task are Vitest, jsdom, Testing Library React, and Testing Library user-event.

## Exercise 0.2 pagination

EvidenceGrid accepts clips, page, and pageSize (default 6). Its calculations follow the supplied contract.

```js
const totalPages = Math.ceil(clips.length / pageSize) || 1;
page = Math.min(Math.max(page, 1), totalPages);
const startIdx = (page - 1) * pageSize;
const visibleItems = clips.slice(startIdx, startIdx + pageSize);
```

The local page parameter is clamped before slicing to support out-of-range callers. Clips must be an array of items with unique stable string _id and title. Page inputs are integers and pageSize must be a positive integer. EvidenceCard uses the clip's _id as its React key.

EvidenceDashboard stores only page, initially 1. It derives totalPages and currentPage during render. When data shrinks or pageSize grows, a guarded update corrects its own page before the UI commits. This keeps page valid if data later grows again. Grid calculations stay in render and no pagination effect or secondary derived state is used. Empty data has one empty page with disabled controls. Fixture data is imported directly and needs no clips state. A later mutable data source must initialize array state with useState([]).

The 13 sample records cover three pages at the default size. The page labels them as fictional demonstration data and each card says it is an illustrative sample. Their content consists of generic numbered items.

Agent verification on December 4, 2026 followed Contract → Fail Test → Implement → Refactor review.

- Before implementation, npm test passed the 13 existing tests and failed to resolve the missing EvidenceDashboard.jsx import in the new pagination suite.
- After implementation, npm test passed 31 tests in total, comprising 8 reducer tests, 5 theme tests, and 18 pagination cases.
- Cases cover default and custom sizes, exact and partial pages, empty arrays, immutable input, navigation boundaries, invalid page ranges, dataset shrink/empty/growth, pageSize changes, and stable card identity after reordering.
- The real App composition test confirms that a page change preserves the theme and causes no additional ThemeToggle renders. A theme change preserves the current page.
- npm run build passed. Source review found useEffect only in ThemeSync, with page as the only pagination state. Refactor review retained the direct calculations and small component boundaries.
- Legacy React 8 source was unavailable, so historical initialization, derived state, and key bugs could not be reproduced. Implementation follows the Code Contract directly.

Initial pagination verification used jsdom. Browser pagination was subsequently checked during the responsive task below. React DevTools Profiler remains pending. No dependencies were added in the pagination task.

## Responsive layout verification

The shell uses width 100%, a 76rem maximum width, fluid padding, and min-height 100dvh. EvidenceGrid uses a named inline-size container and CSS Grid. Container widths below 36rem use one column, 36rem and above use two, and 60rem and above use three. Card text can wrap inside minmax(0, 1fr) tracks. Pagination uses a wrapping flex layout. Native buttons retain 44px minimum width/height and a visible focus outline.

Source inspection found no legacy React 7 files or rigid 800px containers. This task changes CSS and verification documents. Split Context and pagination calculations retain their existing implementation.

Agent checks on December 4, 2026 followed Contract → Fail Test → Implement → Refactor review.

- Before styling, Chrome reported grid display block, container-type normal, and shell min-height 0px. The responsive contract check returned false. This was expected missing functionality.
- After styling, Chrome reported grid display grid, container-type inline-size, and shell min-height equal to viewport height.
- npm test passed all 31 tests. npm run build and git diff --check passed. Refactor review retained the small CSS rules without additional abstractions or JavaScript listeners.

Actual Chrome responsive emulation results follow. Widths and heights are CSS pixels. These are browser-emulated devices.

| Viewport | Evidence container width | Grid columns | Horizontal overflow |
| --- | --- | --- | --- |
| 320 × 640 | 288 | 1 | None |
| 375 × 812 | 343 | 1 | None |
| 768 × 1024 | 722 | 2 | None |
| 1440 × 900 | 1152 | 3 | None |

- At a fixed 1440px viewport, changing only container width to 320, 700, and 1100px yielded 1, 2, and 3 columns. This confirms container-based behavior.
- A temporary long unbroken card title wrapped within its card at all four viewport sizes. The original text was restored after each check.
- At 320px with root text size increased to 200%, no horizontal overflow occurred. All controls remained at least 44 × 44px. This checks text enlargement independently of browser zoom.
- At normal text size, ThemeToggle measured approximately 130.66 × 44px, Previous 93.66 × 44px, and Next 67.11 × 44px.
- Desktop and mobile screenshots were inspected for wrapping and spacing. Keyboard checks at 320px confirmed focus-visible on ThemeToggle, Next, and enabled Previous. Enter changed theme and advanced pagination. The final page displayed one card with Next disabled and no overflow.
- Computed color contrast ratios were 16.96 for body/card text in both themes, 12.03 dark and 14.39 light for enabled button text, and 8.28 dark and 7.23 light for the focus color against the page background. Disabled controls retain reduced opacity.

Remaining browser checks include physical mobile/tablet devices, mobile browser toolbar expansion/collapse affecting dvh, Safari and Firefox, actual browser zoom, forced-colors mode, and React DevTools Profiler. No dependencies were added for responsive styling.

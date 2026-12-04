# EX0 Task Decomposition

## Scope and workflow

Exercises 0.1 and 0.2 are integrated in the Sprint 1 dashboard shell. Implementation is complete. React DevTools Profiler verification remains Not Verified, with manual steps in README.md.

For every task, confirm its contract, run a relevant test that fails for the expected missing behavior, implement the smallest change, and refactor with passing checks. Planned checks are acceptance criteria until actual evidence is recorded. Use React built-in state tools and CSS.

## State structure

The proposed initial shared state follows the assignment.

```js
{ theme: 'dark', activeTab: 'reels' }
```

| State or value | Owner | Contract |
| --- | --- | --- |
| `theme` | `appReducer` through `AppProvider` | `'dark'` or `'light'`, initially `'dark'` |
| `activeTab` | `appReducer` through `AppProvider` | Nonempty tab ID, initially `'reels'`. Confirm additional IDs against the assigned UI task. |
| `page` | `EvidenceDashboard` local state | One-based positive integer, initially `1`. Page shifts stay local. |
| `clips` | Local fixture supplied by dashboard | Array initialized as `[]` if held in state. Each clip has a unique stable string `_id` and display `title`. Confirm further fields when cards are assigned. |
| `pageSize` | Grid and pagination prop | Positive integer, default `6` |
| `totalPages`, `visibleItems` | Derived during render | Compute from `clips`, `page`, and `pageSize`. |

Implemented reducer actions are `{ type: 'TOGGLE_THEME' }` and `{ type: 'SET_ACTIVE_TAB', activeTab }`. Toggle dark to light and light to dark. Return a new state for changes, preserve unrelated fields, and return the existing state for unknown actions or invalid tab payloads. Invalid tab payloads are missing, non-string, or blank values. The minimal clip shape remains a planning choice for the corresponding task.

## Component and module contracts

The reducer, provider, theme components, grid, cards, and pagination are implemented. EvidenceDashboard currently provides the local page owner and sample list. Its full Sprint 1 shell is planned separately.

| Planned module | Input | Output and responsibilities |
| --- | --- | --- |
| `src/state/appReducer.js` | `(state, action)` | Pure next state. Preserve inputs. DOM, storage, timers, and other side effects belong outside the reducer. |
| `src/context/AppProvider.jsx` | `{ children }` | Export `AppStateContext` and `AppDispatchContext`, both created with `null`. Use `useReducer(appReducer, initialState)` and nest state provider around dispatch provider as shown in the assignment. Pass `state` and `dispatch` directly. |
| `src/components/ThemeToggle.jsx` | No changing props | Consume dispatch context only, dispatch `TOGGLE_THEME` from a native button with a stable accessible name such as `Toggle theme`. Keep this component outside the pagination state subtree. |
| `src/components/ThemeSync.jsx` | No props | Consume the state context and synchronize document.documentElement.dataset.theme in useEffect with a theme dependency. Return null. |
| `src/components/EvidenceDashboard.jsx` | `{ clips, pageSize = 6 }` | Own only page state. Derive totalPages and clamp currentPage during render. A guarded update to its own page corrects out-of-range state before commit when clips or pageSize change. |
| `src/components/EvidenceGrid.jsx` | `{ clips, page, pageSize = 6 }` | Derive `totalPages = Math.ceil(clips.length / pageSize) || 1`, `startIdx = (page - 1) * pageSize`, and `visibleItems = clips.slice(startIdx, startIdx + pageSize)` during render. Render `EvidenceCard` with `key={clip._id}`. |
| `src/components/EvidenceCard.jsx` | `{ clip }` | Semantic evidence item showing supplied fixture content. Define media fields only when required by its task. |
| `src/components/Pagination.jsx` | `{ page, totalPages, onPageChange }` | Native buttons request valid page numbers. Clamp page to the range 1..totalPages, where totalPages is a positive integer. Disable previous at 1 and next at totalPages. Show current page status. |
| `src/components/DashboardLayout.jsx` | No props | Compose the header and memoized ThemeToggle, section navigation, and EvidenceDashboard. Read shared state and dispatch. Filter 20 fictional fixtures into Reels/Documents. Key the page owner by activeTab to reset page on section changes. |
| `src/App.jsx` | No props | Compose ThemeSync and DashboardLayout. AppProvider is mounted in main.jsx. |
| `src/styles.css` | Theme and container size | Shell min-height 100dvh, fluid width/padding, named inline-size evidence container, grid columns at 36rem/60rem container widths, wrapping content, and touch targets at least 44 × 44 CSS pixels. |

For valid inputs, grid slicing follows the supplied JSX contract exactly. Grid normalizes its local page parameter before slicing for out-of-range callers. Page inputs are integers and pageSize is a positive integer. Dashboard owns the valid page range `1..totalPages`. Empty clips produce one empty page with disabled navigation. Dataset changes derive a valid page during render and correct the stored page with a guarded self-update. No effect stores sliced data.

## Tasks

### 1. Pure Reducer

- Confirm initial state, action payloads, and invalid-action behavior.
- Fail Test — prove missing theme toggle and tab updates fail, including input immutability and unknown actions.
- Implement — add the pure reducer with the smallest explicit action switch.
- Refactor — remove duplication only where needed and rerun reducer checks.

### 2. Split Context

- Confirm provider nesting and separate state and dispatch consumers.
- Fail Test — mount consumers under the provider and assert initial state and dispatch-driven updates.
- Implement — add the two contexts and provider using the required JSX structure.
- Refactor — keep dispatch identity stable and avoid wrapping it in a newly created object.

### 3. Theme Toggle

- Confirm dark/light behavior, DOM theme target, keyboard operation, and accessible button name.
- Fail Test — assert successive clicks toggle dark → light → dark and the reducer remains free of DOM writes.
- Implement — add the dispatch-only button and theme synchronization outside the reducer. Use `className` in JSX and assign the actual theme value to `dataset.theme`.
- Refactor — ensure the toggle receives no page state or changing page props. Verify its page-shift render behavior in Task 7.

### 4. Derived Pagination

- Confirm positive integer page and pageSize contracts, empty data, and boundary controls.
- Fail Test — check empty data, one page, multiple pages, default size six, and a partial final page with stable clip IDs.
- Implement — add local page state, grid, cards, and controls. Derive slices during render. Initialize array state correctly when needed.
- Refactor — remove duplicated derived state. Confirm pagination needs no `useEffect`.

### 5. Container Queries

- Confirm the grid responds to its container, the shell uses `100dvh`, and touch targets meet the 44 × 44 minimum.
- Fail Test — record the layout's unmet criteria before styling.
- Implement — add a named or unnamed inline-size container, `@container` breakpoints, flexible grid columns, and touch target sizing.
- Refactor — remove rigid 800px widths and verify both viewport resizing and an independently resized container.

### 6. Dashboard Integration

- Confirm the shell combines Exercises 0.1 and 0.2 under the Sprint 1 evidence archive theme for Himass and TanVuu.
- Fail Test — verify the composition and intended event flow before wiring the components.
- Implement — compose the theme-aware shell and local fixture-based dashboard. Mark sample evidence as demonstration data.
- Refactor — keep theme controls outside the page-state subtree and ensure stable keys and valid page changes.

### 7. Testing

- Add only the test tooling required for assigned feature checks. Select a minimal React-compatible test setup at that time.
- Run reducer, provider, theme, and pagination checks through normal entry points and run `npm run build`.
- Manually verify keyboard controls, empty and partial pages, container responsiveness, and touch target dimensions.
- Use React DevTools Profiler after initial mount. Record a page shift and verify ThemeToggle has zero renders caused by it. Capture real evidence and account for development StrictMode mount behavior.
- Review the composition if the toggle renders on page shifts. Split contexts isolates context updates, while local pagination placement and component props also determine rendering.
- Record commands, results, and remaining verification limits in the README. The scaffold build alone does not verify feature behavior.

### 8. AI Failure Audit

- Update AI_FAILURE_AUDIT.md immediately when an actual AI failure is observed during any task.
- Include Hallucination Tracking, Engineering Analysis, and Verified Manual Fix with real before/after evidence.
- Aim for roughly three representative failures if they occur. Record the actual count, including zero.
- Exclude intentional TDD failures and instructor-injected legacy bugs. Preserve genuine logs and report manual verification honestly.

## Completion and commits

Each task ends with its actual verification result, any observed audit entry, and one proposed atomic Conventional Commit. Sprint 1 requires at least two atomic commits in the eventual user-created history. Commit creation remains with the user.

Current task status follows the completed work.

- Task 1 implementation and reducer tests are complete. All 8 Node tests pass.
- Task 2 implementation, production build, and provider consumer tests are complete.
- Task 3 is complete. Theme and keyboard DOM tests pass. Real Chrome verified keyboard focus, focus outline, and dark/light switching.
- Task 4 is complete with 18 pagination test cases and a working sample list under App.
- Task 5 is complete. Chrome checked 320, 375, 768, and 1440px viewports, independent container resizing, long-title wrapping, 200% root text, focus, touch targets, and contrast. Detailed results and untested environments are in README.md.
- Task 6 is complete. DashboardLayout integrates the archive theme, selected sections, theme controls, grid, cards, and pagination.
- Task 7 has 8 Node reducer tests and 27 Vitest DOM tests. Clean npm ci, lint, tests, and build pass. Chrome confirmed the final shell's responsive layout, touch targets, keyboard navigation, and page/theme interactions. React DevTools Profiler is Not Verified. Other browsers and physical devices remain pending.
- Task 8 records three actual tooling/edit-command failures with original evidence, engineering analysis, and agent-verified fixes. Final production-source review found no newly verified defect. Human manual verification has not been supplied. WebSocket Live Defense is Pending Implementation.

The existing history contains seven actual commits, six for EX0, satisfying the minimum two atomic commit checkpoint. Final engineering review creates no commit or push.

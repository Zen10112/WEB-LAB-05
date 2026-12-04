# Lab 5 EX0

One independent React + Vite project for Exercise 0.1 (Pure useReducer & Split Context), Exercise 0.2 (Zero-Effect Pagination & Container Queries), and Sprint 1 (#JusticeForHimassTanVuu Evidence Dashboard Shell).

## Current status

Only the project scaffold and planning documents are initialized. The app renders a static scaffold page. Feature contracts and future acceptance checks are defined in TASK_DECOMPOSITION.md.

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

The terminal prints the local server URL. All dependencies and scripts belong to EX0. Runtime dependencies are React and React DOM. Build dependencies are Vite and its React plugin.

## Files

- `src/main.jsx` mounts the app with React StrictMode.
- `src/App.jsx` contains the static scaffold page.
- `src/styles.css` contains minimal base styles.
- `vite.config.js` enables JSX through the React plugin.
- `TASK_DECOMPOSITION.md` defines the state, component contracts, task sequence, and verification plan.
- `AI_FAILURE_AUDIT.md` tracks actual AI failures and verification evidence.

## Development workflow

For each assigned feature, follow Contract → Fail Test → Implement → Refactor. Capture a meaningful failing test before implementation and verify again after changes. JSX is the required component format.

Feature tests and React DevTools Profiler checks remain pending until their tasks are assigned. The Sprint 1 rubric requests at least two atomic commits. Propose one atomic Conventional Commit after each task for the user to execute.

## Scaffold verification

Verified by the agent on December 4, 2026.

- Before implementation, the scaffold existence check failed as expected because `package.json` was absent.
- After initialization, required scaffold files and the `vite build` script passed the existence check.
- `npm install` completed successfully and reported 0 vulnerabilities.
- `npm ls --depth=0` confirmed only the four declared direct dependencies.
- `npm run build` passed with Vite 8.4.1 and generated `dist/`.
- Git status showed the EX0 scaffold files and the pre-existing untracked root rules file. EX1, EX2, and EX3 had no reported changes.

Browser rendering, feature tests, and React DevTools Profiler verification are pending. Generated `dist/` and installed `node_modules/` are ignored by Git.

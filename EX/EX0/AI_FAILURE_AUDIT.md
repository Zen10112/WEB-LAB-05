# EX0 AI Failure Audit

## Review scope and result

Final engineering review performed by the AI agent on December 4, 2026 against commit d32961c and the working tree. Source inspection and automated checks identified no verified AI-generated production-code failures. Three verified AI-generated tooling/command failures occurred during development and documentation. All three are recorded below with actual snippets and evidence.

The Corrected Production Code fields identify whether application source required a change. Operational corrections are recorded with their actual sequence. No broken React implementation is invented.

Hallucination Tracking uses generated commands, retained terminal output, historical npm logs, and committed configuration. Engineering Analysis explains cause and impact. Verified Manual Fix distinguishes agent corrections from student manual checks.

## Status definitions

| Status | Meaning |
| --- | --- |
| Detected & Fixed | A real failure was observed and its correction passed the stated agent-run verification. |
| Detected & Unresolved | A real failure remains unresolved. No current entry has this status. |
| Not Detected | No verified failure was found within the listed checks. |
| Not Applicable | The field or scenario does not apply to this implementation. |
| Not Verified | The required observation or student evidence has not been obtained. |

Student manual verification is **Not Verified** for every failure. Agent-operated browser checks and automated tests are attributed to the agent.

## EX0-AI-001

### Failure ID

EX0-AI-001

### Title

Incompatible lint dependency selection.

### Affected File

EX0/package.json and EX0/package-lock.json tooling configuration. The initial failed install did not establish the proposed dependency set. The final configuration is EX0/eslint.config.js.

### Original AI-Generated Snippet

Actual command issued during Sprint 1 integration.

```sh
npm install -D eslint @eslint/js eslint-plugin-react-hooks eslint-plugin-react globals --fetch-retries=0 --fetch-timeout=30000
```

### Evidence

The command exited with code 1. Actual terminal diagnostics included these lines.

```text
npm error code ERESOLVE
npm error Found: eslint@10.16.0
npm error Conflicting peer dependency: eslint@9.39.5
npm error peer eslint@"^3 || ^4 || ^5 || ^6 || ^7 || ^8 || ^9.7" from eslint-plugin-react@7.37.5
```

The original log remains at C:/Users/PC/AppData/Local/npm-cache/_logs/2026-12-04T08_11_37_247Z-debug-0.log. The final review reread its command title, ERESOLVE diagnostic, selected version, plugin peer range, and exit 1. The excerpt preserves evidence independently of that machine-local log.

### Engineering Analysis

The React lint plugin rejected ESLint 10. Dependency resolution stopped before lint could run. An intermediate retry with ESLint 9 installed but emitted an unsupported-version warning. The final correction removed the unnecessary plugin and retained the current ESLint major with the compatible Hooks plugin.

### Root Cause

The agent assumed current package versions were mutually compatible without inspecting the React plugin's peer range.

### Corrected Production Code

Application source change — **Not Applicable**. The correction affects tooling. The actual final manifest values are @eslint/js ^10.0.1, eslint ^10.16.0, eslint-plugin-react-hooks ^7.1.1, and globals ^17.15.0. eslint-plugin-react is absent. The lint script is `eslint . --max-warnings=0`.

The corrected eslint.config.js is reproduced exactly below.

```js
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]' }],
    },
  },
];
```

### Verification Method

The agent inspected installed Hooks peer metadata accepting ESLint 10, then ran npm install, npm ls --depth=0, npm run lint, npm test, and npm run build. A subsequent clean npm ci passed after resolving EX0-AI-002. The final review compared the manifest with commit d32961c and reran lint, tests, and build.

### Verification Result

Installed tooling showed ESLint 10.16.0 and no eslint-plugin-react. Clean installation succeeded. Final-review lint exited 0 with zero warnings, all 35 tests passed, and build exited 0. The unused-variable rule allows PascalCase JSX bindings, so component tests and source review supplement lint.

### Status

**Detected & Fixed** by the AI agent. Student manual verification — **Not Verified**.

## EX0-AI-002

### Failure ID

EX0-AI-002

### Title

Clean installation attempted while Vite held a Windows native module.

### Affected File

EX0/node_modules/@rolldown/binding-win32-x64-msvc/rolldown-binding.win32-x64-msvc.node and the install workflow. This generated file is ignored by Git. Application source was unaffected.

### Original AI-Generated Snippet

Actual command issued while the agent's Vite server was running.

```sh
npm ci --fetch-retries=0 --fetch-timeout=30000
```

### Evidence

The invoked command returned code 1. Actual terminal output included these lines.

```text
npm error code EPERM
npm error syscall unlink
npm error path C:\Users\PC\Documents\WEB-LAB05\EX\EX0\node_modules\@rolldown\binding-win32-x64-msvc\rolldown-binding.win32-x64-msvc.node
```

The original log remains at C:/Users/PC/AppData/Local/npm-cache/_logs/2026-12-04T08_15_40_288Z-debug-0.log. The final review reread its npm ci title, EPERM unlink diagnostic, exact binding path, and internal npm exit -4048. The enclosing command execution reported failure as code 1.

### Engineering Analysis

Vite had loaded the native Rolldown binding. Windows prevented unlinking it while npm replaced node_modules. Installation stopped partway, requiring a successful clean reinstall before final checks.

### Root Cause

The agent scheduled clean dependency replacement before stopping its own preview process and failed to account for Windows file locking.

### Corrected Production Code

**Not Applicable**. No application patch was needed. The agent sent Ctrl+C to its owned Vite session 65374, waited for exit, and reran the same command after releasing the lock.

```sh
npm ci --fetch-retries=0 --fetch-timeout=30000
```

README.md documents stopping Vite before clean dependency replacement on Windows.

### Verification Method

After stopping Vite, the agent ran npm ci, npm run lint, npm test, and npm run build in EX0, checking actual exit statuses. Final review reran validation against the recovered installation.

### Verification Result

Recovery npm ci exited 0, added 200 packages, and audited 201 packages with 0 vulnerabilities. Lint, all 35 tests, and build passed. Final-review lint, all 35 tests, and build also passed.

### Status

**Detected & Fixed** by the AI agent. Student manual verification — **Not Verified**.

## EX0-AI-003

### Failure ID

EX0-AI-003

### Title

Unsupported duplicate-path operations in an audit replacement patch.

### Affected File

EX0/AI_FAILURE_AUDIT.md. The rejected patch made no file change.

### Original AI-Generated Snippet

The exact opening operation lines of the generated patch are reproduced below. The audit text following the Add File directive is omitted from this excerpt.

```text
*** Begin Patch
*** Delete File: C:/Users/PC/Documents/WEB-LAB05/EX/EX0/AI_FAILURE_AUDIT.md
*** Add File: C:/Users/PC/Documents/WEB-LAB05/EX/EX0/AI_FAILURE_AUDIT.md
```

### Evidence

During this final review, apply_patch returned the following actual error.

```text
apply_patch verification failed: invalid patch: multiple operations target C:\Users\PC\Documents\WEB-LAB05\EX\EX0\AI_FAILURE_AUDIT.md
```

### Engineering Analysis

The patch parser rejected two operations targeting one path. The replacement audit was not written by that invocation, so documentation completion required a corrected operation sequence. Production source was unaffected.

### Root Cause

The agent assumed a delete-plus-add replacement of the same path was supported within a single patch.

### Corrected Production Code

**Not Applicable**. This was a documentation-editing command failure. The actual recovery used two separate awaited patch calls. Their operation payloads are reproduced below.

```text
*** Begin Patch
*** Delete File: C:/Users/PC/Documents/WEB-LAB05/EX/EX0/AI_FAILURE_AUDIT.md
*** End Patch
```

The second call added this audit at the same path with the Add File directive and its full replacement text. It completed before the final document checks.

### Verification Method

The agent checked both patch results and then checked the replacement audit's presence, required field headings, and exact copied ESLint configuration against the real source file. git diff --check verifies whitespace integrity.

### Verification Result

Both separate patch calls succeeded. Document validation passed for all three required field sets. The reproduced ESLint code exactly matched eslint.config.js after newline normalization. git diff --check exited 0.

### Status

**Detected & Fixed** by the AI agent. Student manual verification — **Not Verified**.

## Engineering review matrix

Not Detected reports the outcome of the listed checks. Contracts require integer pages, positive integer pageSize, and clips arrays with unique stable string IDs.

| Concern | Status | Evidence and limit |
| --- | --- | --- |
| Reducer purity | Not Detected | State calculations only. Frozen-input tests pass. DOM MutationObserver, storage spies, and fetch spy see no activity from exercised actions. |
| State mutation | Not Detected | Theme/tab updates return new objects and preserve frozen state/actions. Unknown actions preserve the original reference. |
| Split Context | Not Detected | Two null-default contexts. State Provider encloses Dispatch Provider with direct values. Consumer tests pass. |
| dataset.theme synchronization | Not Detected | ThemeSync assigns the current theme in useEffect with [theme]. Initial synchronization and round trips pass. Reducer has no DOM access. |
| ThemeToggle render isolation | Not Detected | Dispatch-only memoized button sits outside local page state. App render-spy tests observe no extra button renders for page/section changes. |
| React DevTools Profiler recording | Not Verified | Earlier Chrome inspection found a hook with zero registered renderers. No usable recording was obtained. README contains manual steps. |
| Zero-effect pagination | Not Detected | Counts, offsets, slices, and currentPage are render calculations. Only page uses state. Dataset/pageSize boundary tests pass. A guarded self-update corrects page without an effect. |
| Stable keys | Not Detected | Cards use key={clip._id}. Reorder tests preserve DOM identity. Final review checked all 20 fixture IDs for uniqueness. |
| CSS Container Queries | Not Detected | Named inline-size container and 36rem/60rem queries. Earlier Chrome checks at a fixed 1440px viewport resized only the container to 320/700/1100px and observed 1/2/3 columns. |
| 100dvh and overflow | Not Detected | Shell uses min-height 100dvh. Earlier Chrome emulation at 320/375/768/1440px found no overflow. Dynamic mobile browser chrome remains Not Verified. |
| Accessibility on exercised paths | Not Detected | Native named buttons, aria-pressed, named nav landmarks, status text, keyboard tests, and focus styles. Earlier Chrome measured all controls at least 44 × 44px. |
| Full device/accessibility coverage | Not Verified | Physical devices, screen readers, Safari/Firefox, forced colors, and actual browser zoom lack recorded verification. |
| Legacy React 3/6/7/8 bugs | Not Applicable | No legacy source supplied. Slide examples were excluded from AI failure counts. |
| Persistent WebSocket through 15 messages | Not Applicable | Pending Implementation. No EX0 WebSocket Code Contract exists. Network Inspection and connection persistence are Not Verified. |

## Verification record

Final-review commands ran from EX0 on December 4, 2026.

| Check | Actual result | Performed by |
| --- | --- | --- |
| npm run lint | Exit 0, zero warnings | AI agent |
| npm test | Exit 0, 8 Node tests and 27 Vitest tests passed | AI agent |
| npm run build | Exit 0, Vite transformed 26 modules and built dist | AI agent |
| Fixture uniqueness | PASS, 20 fixture IDs are unique | AI agent |
| Source review | Only ThemeSync uses useEffect. EvidenceDashboard stores page. Keys and CSS match the matrix. | AI agent |
| Historical npm logs | Both original error logs reread successfully | AI agent |
| Audit document validation | Three failure entries contain the required fields. Copied ESLint configuration matches source. git diff --check passed. | AI agent |
| Prior Chrome checks | Real observations retained from implementation tasks and described in README | AI agent |
| Fresh browser/Profiler recording in final review | Not Verified, no recording performed | None |
| Student Live Defense/manual execution | Not Verified, no student evidence supplied | None |

The review updates documentation. No newly verified production-code defect required a patch.

## Exclusions and pending work

Intentional TDD missing-import failures and the pre-styling layout check are excluded. Sandbox network restrictions are environment constraints. The unsupported ESLint 9 retry belongs to EX0-AI-001's correction history. Instructor-injected bugs are excluded. All three genuine tooling failures in the available record are detailed above.

WebSocket Live Defense is **Pending Implementation**. No WebSocket or 15-message trace was created. Later verification requires an assigned Code Contract and actual Network Inspection evidence.

The repository contains seven real commits, six affecting EX0, including d32961c for Sprint 1 integration. The minimum two atomic-commit checkpoint is satisfied. This review creates no commit or push.

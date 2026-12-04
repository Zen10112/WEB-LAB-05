# Lab 5 EX1

This independent project will combine Exercise 1.1 vertical reels, Exercise 1.2 Express 5/Mongoose 8 atomic endorsements, and Sprint 2 integration.

## Current scope

The Exercise 1.1 layout displays three vertical demo reels with native video controls, clip details, disabled Endorse buttons, and sample endorsement counts. The backend retains its connection scaffold. Autoplay, visibility-based pause, business routes, schemas, seed data, live counters, and frontend/backend integration remain planned in TASK_DECOMPOSITION.md.

The current layout runs with npm run dev:frontend alone. The footage is bundled locally, so the layout needs no backend connection.

EX1 was empty before initialization. No legacy frontend/backend code was available to inspect for the slide's historical bugs.

## Setup

Use Node.js 22.12+ and npm. Initial setup uses Node.js 26.8.2 and npm 11.19.1. From this EX1 folder, install the frontend and backend dependencies together.

```sh
npm ci
```

Start MongoDB Community Server locally before starting the backend. Its URI is mongodb://127.0.0.1:27017/lab05_ex1. Copy backend/.env.example to backend/.env if local overrides are needed. The same local URI is the startup default. PORT defaults to 3001. Node loads the optional .env file through its built-in environment-file support.

Open two terminals in EX1 and run one command in each.

```sh
npm run dev:frontend
```

```sh
npm run dev:backend
```

The frontend terminal prints its Vite URL. The backend listens on http://127.0.0.1:3001 after MongoDB connects. The scaffold has no API routes, so requests currently receive Express's default 404 response. Startup reports an error if MongoDB is unavailable.

## Checks

```sh
npm run build
npm run check:backend
```

The first command builds the frontend. The second checks backend JavaScript syntax. Feature test tooling will be selected when the relevant task is assigned. These checks alone establish no autoplay, 60fps, database-counter, concurrency, or accessibility result.

## Structure

```text
EX1/
  package.json
  package-lock.json
  frontend/
    package.json
    vite.config.js
    index.html
    public/media/
      keyboard-demo.webm
      keyboard-demo.jpg
    src/
      main.jsx
      App.jsx
      styles.css
      components/
        ReelsFeed.jsx
        ReelCard.jsx
      data/
        demoReels.js
  backend/
    package.json
    .env.example
    src/
      app.js
      server.js
  TASK_DECOMPOSITION.md
  README.md
  AI_FAILURE_AUDIT.md
```

EX1 owns its workspace lockfile and dependencies. React and React DOM are frontend runtime dependencies. Vite and its React plugin are build dependencies. Express 5 and Mongoose 8 are backend runtime dependencies.

## Development

Follow Contract → Fail Test → Implement → Refactor for each assigned feature. Keep real AI failure evidence in AI_FAILURE_AUDIT.md as it occurs. Use demonstration media and records clearly labeled as examples. Record real browser and database results when the corresponding tasks are performed.

After each task, propose one atomic Conventional Commit. Commit and push actions require the user's instruction.

## Initialization verification

Agent-run checks on December 4, 2026 produced the following results.

- The initial scaffold contract check failed as expected because package.json did not exist.
- npm install succeeded with 0 reported vulnerabilities.
- npm ls --depth=0 confirmed React/React DOM 19.3.1, Vite 8.4.1, React plugin 6.3.1, Express 5.3.0, and Mongoose 8.24.12.
- npm run build passed for the JSX frontend.
- npm run check:backend passed for both backend source files.
- A temporary HTTP listener using the actual Express app returned the expected 404 and was closed after the check.
- Mongoose connected to mongodb://127.0.0.1:27017/lab05_ex1 and a database ping succeeded. The connection was then closed. No records were written.

At the initialization checkpoint, browser rendering, live video behavior, feature endpoints, database writes/atomicity, concurrency, and student manual verification were Not Verified. Subsequent layout checks are recorded below.

## Vertical Reels layout

ReelsFeed maps stable demo IDs to ReelCard. Its focusable scrolling region uses height 100dvh, overflow-y auto, and scroll-snap-type y mandatory. Every reel uses scroll-snap-align start and min-height 100dvh. Flex layout allows cards to grow for enlarged text. The video fills a flexible frame with object-fit cover. Native browser controls support manual playback. A final information panel explains the sample footage and attribution.

Each Endorse button is disabled and associated with the visible Endorsement API pending message. Counts are labeled sample. No click handler increments a local counter. There is no scroll event handler, React scroll state, IntersectionObserver, or autoplay attribute in this layout task.

### Demonstration media

All three cards reuse Speed typing with dvorak by Enteryourname0000 under CC0 1.0. This generic keyboard clip is a Handcam POV layout placeholder. Card titles, descriptions, and counts are fictional examples. A local poster was extracted from the bundled video at 0.1 seconds. Source information and license are available on the original file page. [Wikimedia Commons media source](https://commons.wikimedia.org/wiki/File:Speed_typing_with_dvorak.webm)

The video is 1280 × 720, approximately 76.909 seconds, and 5,534,083 bytes. The same source is reused deliberately to keep this layout task small.

### Layout verification

Agent-run checks on December 4, 2026 followed Contract → Fail Test → Implement → Refactor.

- Before implementation, Chrome found neither reels-feed nor reel-card in the scaffold.
- After implementation and the text-enlargement correction, npm run build passed with 19 transformed modules.
- Chrome checked 320 × 640, 375 × 812, 768 × 1024, 1440 × 900, and 844 × 390. Feed/card heights matched the viewport at normal text size, with no horizontal overflow and object-fit cover.
- At 320 × 640 with root text increased to 200%, the first card grew to 1701px and its content fit within it. The fixed-height version had previously overflowed. AI_FAILURE_AUDIT.md records the actual failure and correction.
- Tab focused the feed, and PageDown moved scrollTop to 640px with card starts at 0, 640, and 1280px. Computed scroll snapping was y mandatory.
- Endorse buttons measured approximately 90.67 × 44px on mobile and remained disabled. Videos loaded locally, had no autoplay flag, and were paused at startup.
- Mobile and landscape screenshots were reviewed for spacing, text wrapping, video cropping, and clip information. Source review confirmed no scroll listener or state updates.

Measured 60fps performance, physical mobile devices, screen-reader testing, Safari/Firefox, visibility-based playback, and backend integration remain Not Verified. Enlarged text is a browser CSS check, and actual browser zoom remains Not Verified.

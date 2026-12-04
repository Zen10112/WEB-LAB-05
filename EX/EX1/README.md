# Lab 5 EX1

This independent project will combine Exercise 1.1 vertical reels, Exercise 1.2 Express 5/Mongoose 8 atomic endorsements, and Sprint 2 integration.

## Current scope

Exercise 1.1 displays three vertical demo reels with visibility-based muted playback, native video controls, a CSS audio-text marquee, and accessible animation controls. Exercise 1.2 provides a Reel model, GET listing, atomic PATCH endorsements, and idempotent demo seed on local MongoDB. Frontend/backend wiring awaits Sprint 2. The current frontend retains its disabled Endorse buttons and sample counts.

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

The frontend terminal prints its Vite URL. The backend listens on http://127.0.0.1:3001 after MongoDB connects. GET /api/v2/reels returns the listing. Unknown routes return JSON 404. Startup reports an error if MongoDB is unavailable.

## Checks

```sh
npm run build
npm run check:backend
npm test
npm run test:backend
```

The first command builds the frontend. The second checks backend JavaScript syntax. npm test runs frontend tests. npm run test:backend runs Node model tests and integration tests against local lab05_ex1. The backend tests upsert the same three demonstration records used by the seed command and verify that reseeding preserves existing records. Actual browser media observations are recorded below. Measured 60fps performance and database-counter concurrency remain pending.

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
        AudioMarquee.jsx
      data/
        demoReels.js
  backend/
    package.json
    .env.example
    src/
      app.js
      server.js
      database.js
      seed.js
      data/demoReels.js
      models/Reel.js
      models/Reel.test.js
      routes/reels.js
      routes/reels.test.js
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

## Exercise 1.1 playback and marquee

ReelCard follows the slide's ref/effect/IntersectionObserver structure with threshold 0.75. A card plays only when isIntersecting is true and intersectionRatio is at least 0.75. Otherwise its video pauses. play() rejection is caught, and native controls remain available when browser autoplay policy blocks playback. Cleanup disconnects the observer and pauses its captured video.

The small lifecycle ref prevents a delayed play completion from affecting a replacement effect. A delayed completion after leaving the visible range or unmounting pauses the old video. Visibility is tracked inside the effect and does not cause React scroll-state updates.

AudioMarquee uses a CSS @keyframes transform animation with one accessible text copy. A native button pauses/resumes the text using Enter or Space. Focus styling and 44px minimum button dimensions follow the existing layout. prefers-reduced-motion disables the animation and shows static wrapping text. The animation control is hidden in that mode.

### Verification

Agent-run checks on December 4, 2026 followed Contract → Fail Test → Implement → Refactor review.

- Before implementation, the six observer tests failed because the existing card created no observer, and the marquee suite failed to import the missing component. These were intentional TDD failures.
- After implementation, npm test passed all 7 tests. They cover the 0.75 boundary, lower visibility, offscreen pause, rejected play promises, cleanup, obsolete callbacks, delayed play completions, lifecycle replacement, and keyboard-operated marquee controls.
- npm run build passed with 20 transformed modules. Refactor review retained observer logic in ReelCard and isolated only the reusable marquee UI.
- Chrome at 375 × 812 confirmed the first real local video playing muted while the other two were paused. After scrolling to 812px, only the second video played. A rapid sequence of scroll positions ending at 1624px left the first two paused and the third playing.
- Chrome confirmed animation-name marquee, the pause button changing to Resume text animation with computed animation-play-state paused, and a 44px control height. At 320 × 640 the content fit without horizontal overflow.
- Reduced-motion emulation produced animation-name none, wrapping text, and a hidden animation button. Desktop rendering was also inspected at 1440 × 900.

Autoplay rejection, unmount, and late-promise behavior were verified with controlled test mocks. Real-browser playback was checked with the bundled video. Physical devices, other browser engines, screen-reader behavior, actual browser zoom, and measured 60fps performance remain Not Verified. Endorse/backend behavior belongs to Exercise 1.2 and Sprint 2.

## Basic backend — Exercise 1.2

backend/src/database.js reads MONGODB_URI from the environment, falling back to mongodb://127.0.0.1:27017/lab05_ex1. The dbName option fixes this exercise's database to lab05_ex1. backend/.env is configured locally and ignored by Git. backend/.env.example contains the same local settings for fresh checkouts. Node's environment-file flag loads it from the backend workspace.

The Reel schema includes required title/videoUrl, optional posterUrl/description/label, and endorsements as Number with default 0 and min 0. IDs use MongoDB ObjectId. The API and seed use async/await. The previous scaffold already had no Mongoose callbacks or obsolete connection flags, so implementation directly extends the current APIs.

### Seed and run

Start local MongoDB, then run these commands from EX1.

```sh
npm run seed
npm run dev:backend
```

The seed uses three fixed ObjectIds and $setOnInsert upserts. Running it again preserves existing fields and endorsement counts. No migration was needed because the initial collection contained 0 records. Seed text explicitly labels the records as demonstrations. The media URLs refer to the existing files served by the frontend.

### GET contract

GET http://127.0.0.1:3001/api/v2/reels returns a JSON array sorted by _id. An empty collection returns an empty array. Each record includes _id, title, videoUrl, posterUrl, description, label, endorsements, and Mongoose version metadata. Endorsements is numeric.

The three seed IDs end in 101, 102, and 103. Their counts initially equal 0. Unexpected route errors return status 500 with `{ "error": "Internal server error" }`. Unknown routes return status 404 with `{ "error": "Route not found" }`.

### Backend verification

Agent-run checks on December 4, 2026 followed Contract → Fail Test → Implement → Refactor.

- Initial backend tests failed with missing Reel.js/database.js imports before implementation.
- After implementation and correction of a real mock-cleanup mistake, all 8 backend tests passed. They cover schema type/default/minimum, negative/nonnumeric validation, required fields, the real database connection, repeated seed preservation, GET response data, Express 5 async error propagation, and 404 routes.
- npm run seed completed against lab05_ex1. Repeated runs left exactly the same three demonstration records with stable IDs and preserved counts.
- npm run check:backend passed. Refactor extracted the connection function for reuse by startup, seed, and integration tests.
- The normal npm start --workspace backend entry point loaded .env and listened at http://127.0.0.1:3001. A real HTTP GET returned status 200 and three reels, each with endorsements 0. The owned server was stopped after the check.
- No new dependencies were needed. The model and API use the installed Express 5 and Mongoose 8.

The basic backend checkpoint above preceded the atomic route. Its subsequent verification follows below. No legacy-record conversion was needed. Frontend API wiring and student manual verification remain pending.

## Atomic endorsements — Exercise 1.2

PATCH /api/v2/reels/:id/endorse accepts a reel ID in the path and increments endorsements by exactly 1. A successful request returns status 200 and the updated reel. The request needs no body.

The production update follows the slide contract.

```js
const updated = await Reel.findByIdAndUpdate(
  req.params.id,
  { $inc: { endorsements: 1 } },
  { new: true, runValidators: true },
);
```

Invalid ObjectId strings return 400 with `{ "error": "Invalid reel ID" }`. A valid ID without a reel returns 404 with the slide's `{ "error": "Reel not found" }`. Database errors are passed to the existing error middleware and return a generic JSON 500 response. The single database update performs the increment atomically and does not upsert missing reels. The options preserve the supplied code contract. Mongoose's update validators do not validate $inc itself, as recorded in TASK_DECOMPOSITION.md.

### Concurrency verification

Run `npm run test:backend` from EX1 with local MongoDB available. Integration tests create separate temporary reel documents in lab05_ex1 and delete those specific fixtures after their requests settle. Seed records retain their original counts.

Agent-run results on December 4, 2026 followed Contract → Fail Test → Implement → Refactor review.

- Before implementation, 8 existing tests passed and 5 new endpoint tests failed because the route returned 404. The stress fixture stayed at 7 with 0 successful requests. This was the expected TDD stage.
- After implementation, all 13 backend tests passed. Tests check the exact findByIdAndUpdate arguments/options, one persisted increment and returned document, malformed IDs, missing reels without insertion, and database-error handling.
- The stress test dispatched 50 concurrent HTTP PATCH requests using Promise.allSettled against Express and real local MongoDB. All 50 returned 200, with 0 failures. The persisted count changed from 7 to 57, giving a delta of 50. Response counts covered every value from 8 through 57 exactly once. This run observed no lost updates.
- Actual test diagnostic output was `MongoDB lab05_ex1 stress: baseline=7, requests=50, successes=50, failures=0, final=57, delta=50`.
- npm run check:backend passed. Refactor review retained the small route, matching the slide's try/catch/next structure and reusing existing error handling.

The concurrent update used real MongoDB. The explicit database-error path used a controlled mock. Student manual verification remains Not Verified. Frontend button integration belongs to Sprint 2.

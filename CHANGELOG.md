# Setlog Duo change history

Use this file to find when a change happened and where to inspect it. For current behavior see [Features](docs/FEATURES.md), for release highlights see [Release notes](docs/CHANGELOG.md), and for validation see [Testing](docs/TESTING.md).

For development start with [AGENTS.md](AGENTS.md). Use this history for the relevant change only. Module paths below start at `setlog/js/` unless stated otherwise.

## 2027-01-01 | Setlog 2.0.40

Prevented repeat folder imports before preview and save. Matching covers all active plans in the original or numbered folder. Concurrent imports cannot claim the same folder twice. Existing records stay untouched. Updated core/share.js, io.js, screens/workout.js, store.js, db.js, sw.js, Pages copies, folder-share and recovery tests and docs. All 147 tests passed. Mobile Edge at 360 px covered upgrade from 2.0.38, simulated sharing, pasted links, file input, changed plans, concurrent imports, both profiles, 20 history links and offline reload. Physical Android and native sharing untested.

## 2027-01-01 | Setlog 2.0.38

Progress now scrolls its title and view switch together. Compact profile, filter and zoom controls bring the map about 117 px higher at 360 px in Duo. Updated ui.js, screens/progress.js, screens/muscles.js, css/journal.css, store.js, sw.js, Pages copies and tests/exercise-time-ui.test.mjs. All 145 tests passed. Edge emulation covered 320-800 px, all themes, Solo, Duo, zoom, filters and preview cancellation. Physical phone and installed upgrade untested.

## 2027-01-01 | Setlog 2.0.37

Added optional weekly color targets per profile in screens/muscles.js and core/muscles.js. Saved weeklySetTarget_p1/p2 in existing settings. Updated store.js, sw.js, Pages copies, calculation and feature notes and tests/muscles.test.mjs. All 144 tests passed. Edge at 320px verified Duo settings, period scaling, Auto and offline reload. Physical phone and installed upgrade untested.

## 2026-12-31 | Introduce Setlog Duo on GitHub (runtime unchanged at 2.0.36)

- Reworked the root README.md around a first workout, Solo and Duo, progress, sharing, installation and backups. Added docs/readme-workout.png, docs/readme-duo.png and docs/readme-muscles.png from the local app with sample data.
- Reviewed the mobile screenshots and checked local links and headings. Live GitHub rendering and device installation were not tested.

## 2026-12-31 | Clean up after local tests (runtime unchanged at 2.0.36)

- AGENTS.md and docs/TESTING.md direct future runs to isolate scratch files under the OS temp directory, stop their own helpers and verify cleanup even on failure.
- Local maintenance outside Git removed 166 disposable browser profiles and two incomplete profile folders. Preserved 1,938 test files under C:\workspace\Setlog-test-archive with matching SHA-256 hashes. Left repositories, release bundles, backups and unrelated projects in place. Archived scripts may reference their former absolute paths.
- Checked Git integrity, worktrees, runtime parity and the Node suite. No application or device changes. The worktree index lock remains unavailable to this session.

## 2026-12-31 | Development workflow (runtime unchanged at 2.0.36)

- Use compact topic lookups by default, opt-in full handoffs, short test summaries, targeted browser checks and explicit mirror paths. Verify version format and equality without pinning a release in tests. Changed AGENTS.md, README.md, docs/{AGENT_GUIDE,TESTING,WORKOUT_UI}.md, scripts/{context,check,mirror}.mjs and tests/{agent-guide,context,duo}.test.mjs.
- Confirmed the working files matched 418f1df before edits. Created setlog-dev there. This checkout denied access to the linked Git index lock, so the local commit uses a temporary index. The one-time switch from ui/refresh remains manual.
- Node 24 passed 143 tests. All 72 runtime paths matched. Verified compact and full outputs, simulated test failure, mirror sync, conflict handling and branch alignment in disposable checks. No npm available. No runtime, storage, browser or deployment changes.

## 2026-12-31 | 2.0.36 | Share a template folder

- Share a named folder's active templates as one compressed link or one text file for large plans. Preview the templates before sending or adding. Import missing exercises and new templates together. Preserve existing folders with numbered copies and keep single-template links, backups and active workouts compatible.
- Mirrored setlog/js/{app,core/share,db,io,screens/workout,store,ui}.js, setlog/css/app.css and setlog/sw.js to Pages. Updated tests/{duo,folder-share,recovery}.test.mjs, README.md and docs/{AGENT_GUIDE,CHANGELOG,DATA_MODEL,FEATURES,TESTING,WORKOUT_UI}.md. Used a separate index based on local 2.0.35 (4029bc8) to preserve ui/refresh.
- npm unavailable. Node 24 ran the package command directly. All 142 tests passed and 72 runtime paths matched byte for byte. [Mobile Edge checks](docs/TESTING.md#template-folders-2036) covered link and file flows, Back, offline import and a worker update with active Duo. Disposable data and scripts stayed outside Git. Native sharing, physical Android, installed PWA updates and publication unverified.

## 2026-12-31 | 2.0.35 | Android Back navigation

- Handle browser and Android Back centrally. Close the current overlay, minimize the workout, return through nested screens and revisit recent tabs. Keep Workout home free to exit. Preserve active Solo and Duo drafts and timers. Check for unsaved template, history and exercise edits. History stores only navigation depth. No changes to the database or backup formats.
- Changed setlog/js/{app,ui,editor,pickers,anatomy,screens/progress,store}.js and setlog/sw.js with Pages mirrors, tests/{navigation,duo}.test.mjs, README.md and docs/{AGENT_GUIDE,CHANGELOG,FEATURES,TESTING,WORKOUT_UI}.md. Based on local 2.0.34 (adaee42) using a separate index to preserve ui/refresh.
- npm unavailable. Ran the package command directly with Node 24. All 138 tests passed and 72 runtime paths matched byte for byte. [Mobile browser checks](docs/TESTING.md#android-back-2035) covered nested navigation, rapid Back, confirmations, exercise info, offline recovery and normal exit using synthetic drafts outside Git. Physical Android, installed updates and publication unverified.

## 2026-12-30 | 2.0.34 | Finish review, backup reminders, workout summary and weekly muscle trends

- Review unlogged exercises by participant before saving. Preserve pending, skipped and empty-session handling. Share the existing Profile JSON reminder with idle Workout. Compare best working sets with the same person's previous session, keep records and totals and show weighted muscle distribution. Compare all 30 groups with up to five earlier weeks using the selected counting method. No changes to storage, exports or PR rules.
- Mirrored setlog/js/{anatomy,backup-reminder,sheet,store,workout-controls,core/backup,core/duo,core/muscles,core/recap,screens/muscles,screens/profile,screens/workout}.js, setlog/css/journal.css and setlog/sw.js to Pages. Updated README.md, docs/{AGENT_GUIDE,CALCULATIONS,CHANGELOG,FEATURES,ROADMAP,TESTING,WORKOUT_UI}.md, scripts/context.mjs and tests/{duo,recap}.test.mjs. Used a separate index based on 2.0.33 (301de9d), preserving ui/refresh.
- npm unavailable. Node 24 ran the package command directly. All 133 tests passed and 72 mirrored files matched. [Browser checks](docs/TESTING.md#finish-backup-and-weekly-trends-2034) covered Solo, Duo, simulated share and cancellation, offline use and an active draft upgrade. Disposable fixtures stayed outside the repository. Physical Android, installed PWA, external file storage and publication unverified.

## 2026-12-30 | 2.0.33 | Show 1RM on record sets

- History workout detail keeps the numeric estimate in the right column. Tap the gold PR badge beside a set for its record categories. No changes to calculations, eligibility or stored data.
- Updated setlog/js/{screens/history,store}.js, setlog/css/app.css, setlog/sw.js and Pages mirrors, tests/{exercise-time-ui,duo}.test.mjs, README.md and docs/{AGENT_GUIDE,FEATURES,CHANGELOG,TESTING}.md. Used a separate index based on local 2.0.32 (bfd970b), preserving ui/refresh.
- npm unavailable. Node 24 ran the package command directly. All 127 tests passed and 70 runtime paths matched byte for byte. [Browser checks](docs/TESTING.md#history-record-sets-2033) covered multi-record and weight-only sets, two profiles and offline reload. Disposable fixtures stayed outside Git. Physical Android, installed updates and publication unverified.

## 2026-12-30 | 2.0.32 | Blank missing sets and copy on Add set

- Active Solo and Duo now leave unmatched planned rows blank during display, check-off and Finish. Preserve first-use template targets. Same template respects the latest compatible warm-up and working counts. Add set copies the preceding row's displayed values in that lane, preserving converted precision and excluding RPE, timestamps and completion. No storage changes.
- Changed setlog/js/{core/drafts,core/sessions,editor,store}.js, setlog/sw.js and their Pages copies, tests/{copy-rest,duo}.test.mjs, README.md and docs/{AGENT_GUIDE,FEATURES,CHANGELOG,TESTING}.md. Used a separate index based on local 2.0.31 (747eb6e), leaving ui/refresh unchanged.
- npm was unavailable. Node 24 ran the package test command directly. All 126 tests passed and 70 runtime paths matched byte for byte. [Edge checks](docs/TESTING.md#previous-values-and-add-set-2032) reproduced the bug before the fix and covered both history preferences, offline recovery and a worker update. Disposable fixtures stayed outside Git. Physical Android, installed PWA and publication remain unverified.

## 2026-12-30 | 2.0.31 | Exercise rankings and expanded library

- Added 100 S/A/B exercises and technique variants with reviewed logging formats and independent primary, secondary and stabilizing assignments. Seed version 4 uses the existing upgrade and backup rules. All 210 prior definitions and default mappings matched 2.0.30. No schema or set-count formula changes.
- Progress > Muscles > Details opens Exercise rankings above History. Jump to color-coded S/A/B/C groups, expand reasoning, setup and current role, or open exercise details for the visible person. Confidence stays separate. Matched 793 exercise and muscle pairs, letters and confidence against Setlog_Hypertrophy_Matrix.xlsx. Omitted Heel Walk (C only), aliases and the deferred plank. Unrated, hidden and custom exercises get no default letter.
- Changed setlog/js/{app,store,core/seed,core/targets,core/ratings,core/rankings,screens/muscles,screens/rankings}.js, setlog/css/journal.css, setlog/sw.js and Pages mirrors. Updated README.md, docs/{AGENT_GUIDE,FEATURES,CALCULATIONS,DATA_MODEL,CHANGELOG,ROADMAP,TESTING}.md, scripts/context.mjs and tests/{rankings,duo,exercise-time-ui}.test.mjs.
- Based on local 2.0.30 (3f85ecd) using a separate index. Node 24 ran the package test command directly because npm was unavailable. All 122 tests passed and 70 mirrored paths matched byte for byte. [Browser checks](docs/TESTING.md#exercise-rankings-2031) covered all themes, offline navigation, upgrading with an active Duo draft and duplicate suppression. Badge text contrast ranged from 6.9 to 9.2 against its background. Physical Android, installed PWA and publication unverified.

## 2026-12-29 | 2.0.30 | Desktop template text

- Removed the 700px three-column override from setlog/css/app.css and its Pages copy. The existing single-column template grid now fits the map, labels, menu and set count within the 720px page. Phone styling, calculations and storage are unchanged.
- Updated both js/store.js and sw.js copies, README.md, docs/{AGENT_GUIDE,CHANGELOG,FEATURES,TESTING}.md and tests/{duo,journal}.test.mjs. Based on 2.0.29 (9708d9b) using a separate release index. Node 24 ran the package command directly because npm was unavailable. All 117 tests passed and 67 runtime files matched. [Desktop and phone checks](docs/TESTING.md#desktop-templates-2030) used synthetic fixtures outside Git. Physical devices and installed updates remain unverified.

## 2026-12-29 | 2.0.29 | Muscle history first and collapsible lists

- Progress > Muscles > Details shows History below the weekly chart, then Direct exercises and Contributing exercises. Each list starts expanded and toggles independently. Each history row labels the selected muscle using the existing Primary, Secondary or Stabilizer assignment. The full workout link, person, period, pagination and counting behavior remain intact. No storage or calculation changes.
- Updated setlog/js/screens/muscles.js, setlog/css/journal.css, setlog/js/store.js, setlog/sw.js and the Pages copies. Updated tests/{exercise-time-ui,duo}.test.mjs, README.md and docs/{AGENT_GUIDE,FEATURES,TESTING,CHANGELOG,ROADMAP}.md. S/A/B/C rankings remain deferred.
- Based on the verified local 2.0.28 merge f8740c1. Used a separate index for release/setlog-2.0.29 and preserved ui/refresh. Node 24 ran the package command directly because npm was unavailable. All 116 tests passed and all 67 runtime paths matched. [Mobile checks](docs/TESTING.md#muscle-detail-lists-2029) passed at three widths with disposable data outside Git. Physical Android and installed updates unverified.

## 2026-12-29 | 2.0.28 | README integration

- Combined the fetched README.md layout (2c0f204) with the version and feature notes from 20aa966. Only README.md and this log differ from the tested release. Kept both commits in the local release history and left ui/refresh unchanged.
- Verified the release tree outside those two files, all 67 mirrored runtime files and all 115 tests via Node 24 because npm was unavailable. Publication and physical Android remain unverified.

## 2026-12-29 | 2.0.28 | History comparisons and muscle previews

- History detail shows a compact graph per exercise through the opened session, plus the last two dated results. Rank working sets by kg then reps across repeated cards, with reps-only and limited states. Reuse the owner's allSessions and LineChart. Settings > Appearance > History exercise graphs defaults on. The History list and calendar filter by saved template IDs. No changes to Progress charts, active entry or the backup schema.
- Replace name-based template icons with the shared front and back figures using planned weighted sets. Muscle details list visible primary exercises independently of logged contributions and periods. See [examples](docs/CALCULATIONS.md).
- Mirrored setlog/ and Pages changes in css/journal.css, js/{anatomy,charts,store}.js, js/core/{muscles,progress,templates}.js, js/screens/{history,muscles,profile,workout}.js and sw.js. Updated tests/{duo,exercise-time-ui,history-preview,recovery}.test.mjs, README.md and docs/{AGENT_GUIDE,CALCULATIONS,CHANGELOG,DATA_MODEL,FEATURES,TESTING,WORKOUT_UI}.md.
- npm unavailable. Ran the package command directly with Node 24. All 115 tests passed and 67 runtime files matched byte for byte. [Edge checks](docs/TESTING.md#history-and-muscle-previews-2028) used synthetic data at five widths, a 2.0.27 worker upgrade and offline recovery. Physical Android and installed PWA upgrades unverified. Disposable browser scripts and screenshots stayed outside the repository.
- Verified all files against local release 2.0.27 (131e141) before editing. Used a separate index based on that commit for release/setlog-2.0.28. The linked checkout remains on ui/refresh at 29cf011. No remote operations.

## 2026-12-29 | 2.0.27 | One layout across all six tabs

- Retired Classic, its Settings switch, alternate templates, Duo timer strip and chart branches. Ignore classicUI and newUI in loaded or restored settings. Keep theme, partner visibility, draft and timer behavior and the current JSON schema.
- Removed the Workout wave and background gradients. Shared the redesigned palette, headings and controls across tabs. Updated the Solo sheet, History summaries and calendar, exercise recency column, Measure values and Profile summary. Preserved exercise timing, per-person data and muscle map gestures.
- Mirrored setlog/ and Pages changes to css/{app,journal}.css, index.html, manifest.webmanifest, sw.js, js/{app,sheet,store}.js, js/core/themes.js (regenerated) and js/screens/{exercises,history,measure,profile,progress,timing-ui,workout}.js. Updated README.md, docs/{AGENT_GUIDE,ARCHITECTURE,CHANGELOG,DATA_MODEL,EXERCISE_TIME,FEATURES,TESTING,WORKOUT_UI}.md and tests/{duo,exercise-time-ui,recovery}.test.mjs.
- npm unavailable. Ran the package command directly with Node 24. All 107 tests passed and the 67 runtime paths matched byte for byte. [Edge checks](docs/TESTING.md#shared-layout-2027) covered five sizes and themes, a 2.0.26 service worker upgrade with an intact Duo draft and offline recovery. Disposable fixtures and screenshots stayed outside Git. Physical Android and installed app updates unverified.
- At entry the files matched local 2.0.26 commit cad6427, including files untracked by ui/refresh. The linked worktree denied index.lock. Used a separate index based on cad6427 for release/setlog-2.0.27 in the same repository. The checked-out branch remains ui/refresh at 29cf011. No remote operations.

## 2026-12-29 | 2.0.26 | Exercise time and performed exercises

- Adapted the 2.0.0 reference to `ui/refresh` at `29cf011` in C:/workspace/setlog-ui (2.0.25). Record validated Solo and Duo checkmarks before the immediate draft flush. Undo removes the time. History shows per-card working intervals and shifts matching checkmarks with edited dates. JSON and recovery retain optional millisecond timestamps. Old records stay untimed. CSV and schema 2 are unchanged.
- Both Progress layouts offer Exercise time. Show previous and median comparisons for the same profile, eligible set count, card count and interleaving status in range. Limit the picker to performed movements in visible, selected histories across all dates. See [examples and maintenance](docs/EXERCISE_TIME.md).
- Mirrored js/editor.js, js/core/{drafts,exercise-time}.js, js/screens/{history,progress,timing-ui}.js, css/app.css, js/store.js and sw.js under setlog/ and the Pages root. Updated README.md, docs/{AGENT_GUIDE,CALCULATIONS,CHANGELOG,DATA_MODEL,EXERCISE_TIME,FEATURES,TESTING}.md, scripts/context.mjs and tests/{agent-guide,duo,exercise-time,exercise-time-ui,recovery}.test.mjs.
- npm unavailable. Node 24 ran all 105 tests successfully, including 500 synthetic sessions. All 67 runtime files matched. Disposable Edge 159 at 360px and 412px passed both layouts, profile filtering, linked edit, JSON restore, service worker upgrade and offline recovery. See [test scope](docs/TESTING.md#exercise-time-2026). Harness and screenshots stayed outside Git. Physical Android and installed PWA behavior remain unverified.
- Local handoff for this release uses a Git bundle based on 29cf011. The linked worktree could not lock the index in C:/workspace/setlog209release/.git/worktrees/setlog-ui. Check HEAD before importing the bundle. Packaging used temporary Git metadata and the active source tree. No push.

## 2026-12-28 | 2.0.25 | Classic by default

- Profile > Settings > Appearance > Use new UI opts into the redesign. store.js accepts only newUI=true and drops the old classicUI flag because 2.0.24 could persist its default. Both previous settings now open Classic. Full JSON keeps the new preference. No changes to workout data or timer logic.
- Updated app.js, sheet.js, screens/profile.js, screens/workout.js and screens/progress.js, the service worker and mirrored files. Updated README.md, docs/CHANGELOG.md, AGENT_GUIDE.md, ARCHITECTURE.md, FEATURES.md, DATA_MODEL.md, WORKOUT_UI.md and TESTING.md.
- Updated tests/duo.test.mjs and tests/recovery.test.mjs for version sync, legacy settings, JSON, malformed opt-ins and active drafts. All 85 tests passed via Node directly because npm was unavailable. Disposable Edge profiles at 360px and 412px passed both toggle directions and reloads with a Duo draft. Physical Android and installed service worker upgrade remain untested.

## 2026-12-28 | 2.0.24 | Workout layout and classic switch

- Implemented the supplied three-screen design in screens/workout.js, icons.js, core/templates.js, ui.js and css/journal.css. The start panel and illustrated template previews use real profiles and planned set totals. Existing folder, menu, recency, suggestion and preview actions remain available.
- sheet.js and workout-controls.js pin Duo names, progress rings and independent rest controls under the editable session header. The ring opens exercise navigation. The timer opens that person's rest dialog. The same editor, rest timing, unequal lane counts and Last time actions serve both layouts.
- screens/progress.js and core/progress.js add a selected value, calendar labels, shaded series, range controls and summary columns. Keep scatter points separate and ignore pointer hits on the connecting lines and fills so a second series cannot intercept the first person's points.
- Profile > Settings > Appearance > Use classic UI in screens/profile.js restores the older templates, Duo header and bars, charts and tab bar. store.js defaults classicUI to false. app.js applies the root layout attribute on settings updates. JSON schema 2 carries the preference. No workout migration.
- Updated README.md, index.html, sw.js, version checks, the root runtime mirror, docs/CHANGELOG.md, AGENT_GUIDE.md, FEATURES.md, DATA_MODEL.md, ARCHITECTURE.md, WORKOUT_UI.md and TESTING.md. Added or updated tests/core, duo, journal and recovery (.test.mjs) for cache coverage, totals, calendar labels, draft safety and backup round trips.
- Ran the package test command directly with Node because npm was unavailable. All 84 tests passed. Verified the 65 mirrored files and reviewed synthetic Edge screenshots and real-time checks in five sizes and themes including a minimized Duo reload. See docs/TESTING.md for the accelerated screenshot storage warning. Physical Android, installed updates and service worker lifecycle remain untested. Disposable browser profiles and scripts are outside Git.

## 2026-12-28 | Active checkout and backup

- Updated AGENTS.md and docs/AGENT_GUIDE.md to direct Windows sessions on this PC to `C:\workspace\setlog-ui`. Read the current version there. The 2.0.20 working copy in `C:\Setlog` is reserved for backup and recovery.
- Local backup notices in its AGENTS.md, README.md, docs/AGENT_GUIDE.md and CHANGELOG.md remain separate from this commit. Existing edits and runtime files were preserved. This is a documentation change. No filesystem permissions, chat launch directory, app version or release behavior changed.
- Checked the routing text and both version constants. A fresh chat was not launched to test instruction loading.

## 2026-12-28 | 2.0.23 partner visibility verification

- Recorded the [stress results](docs/TESTING.md#partner-visibility-stress-results-2026-12-28) and linked them from the partner visibility row in docs/AGENT_GUIDE.md. Documentation only. Runtime, version and release summary unchanged.
- Two disposable Edge runs completed 1,100 hide/add cycles in total. Both profiles and all saved records matched at every checkpoint. A separate immediate reload test restored the previous visibility preference in 3 of 12 trials, all after 31 rapid clicks. This issue remains open. Physical Android and interrupted writes remain unverified. Browser scripts and synthetic fixtures stayed outside Git.

## 2026-12-28 | Manual publishing from PowerShell

- Updated AGENTS.md so agents test, review and commit locally, then provide the user with a PowerShell command to publish the reviewed commit. Removed automatic pushes and remote checks. No runtime or version change. Remote publication is left to the user.

## 2.0.23 | 2026-12-28 | Hide and restore the Duo partner

- Added Hide Duo partner and Add Duo partner under Profile > Settings > Profiles. Hiding switches to p1, closes stale partner screens, removes selectors and linked controls, limits charts, muscles and CSV export to p1 and keeps JSON complete. Protected unsaved edits and active workouts. See [features](docs/FEATURES.md) for the example and [data model](docs/DATA_MODEL.md) for the optional setting.
- Mirrored setlog/js/core/duo.js, js/{store,ui}.js, js/screens/{profile,workout,history,exercises,measure,progress,muscles}.js and sw.js at the Pages root. Updated tests/{duo,recovery}.test.mjs, README.md and docs/{AGENT_GUIDE,CHANGELOG,DATA_MODEL,FEATURES,TESTING}.md. Based on 86ae405 in C:/workspace/setlog-ui.
- Node 24 passed 81 tests with the package command run directly because npm was unavailable. All 64 runtime files matched the Pages mirror. Disposable Edge checks at 360px dark and 412px light used one linked workout per person, one visible history card, different bench loads and one vs four sets. Verified all tabs, unsaved partner edit protection, muscle detail and chart, linked controls, template preview, offline reload, Solo repeat, re-enabling during p1 Solo and both draft locks. Browser fixture stayed outside Git. Physical Android, installed upgrade, file picker and actual CSV download unverified.

## 2026-12-28 | Local agent guide and code audit

- Added [the agent guide](docs/AGENT_GUIDE.md) and linked it from AGENTS.md, README.md and docs/FEATURES.md. It maps six tabs to code and regression checks, distinguishes per-person data from shared settings, and records the separate UI work. Updated docs/ROADMAP.md, docs/CALCULATIONS.md and docs/TESTING.md with decisions, the relative heat scale and previous stress results. Corrected the status of 2.0.5–2.0.9 and the workflows below. No app or release version change.
- Updated scripts/context.mjs to include the guide and roadmap in the three source exports, plus relevant lookup and recovery logic. Added tests/agent-guide.test.mjs for referenced modules, suites and export coverage.
- Verified on 2.0.22 at `25e5388` in a separate documentation worktree. Node 24 ran the package test command directly because npm was unavailable. All 79 tests passed there and 69 passed in the older 2.0.20 folder. Checked local links, context exports, both runtime trees, the service worker import graph and a synthetic 1,000-workout JSON round trip with 500 per profile. The data and mirror checks covered 2.0.20, 2.0.21 and 2.0.22. Applied only the guide changes to the older folder.
- The local browser probe timed out. No new browser, installed update, physical phone, forced closure or power-loss result is claimed. Prior browser measurements are labeled separately. Publication held by request.

## 2.0.22 | 2026-12-28 | Review exercise selections and find unfinished cards

- Exercises and Add exercises share result counts, logging formats, filter reset and search. Equipment abbreviations avoid substring false matches. Review shows selection order across filters, allows removal and leaves the draft untouched until Add. Individual selections use the intended person's recent history and counts.
- Jump to exercise opens on All. Remaining keeps any unfinished participant, omits fully skipped cards and preserves repeated entries. Jump rows and folded cards share labeled progress bars. No storage, timer, set scoring or template format changes.
- Mirrored runtime changes under setlog/ and the Pages root in css/app.css, js/core/{catalog,duo}.js, js/{editor,pickers,store,workout-controls}.js, js/screens/exercises.js and sw.js. Cached core/catalog.js. Updated tests/{catalog,context,duo,workout-ui}.test.mjs, README.md, docs/{ARCHITECTURE,CHANGELOG,FEATURES,TESTING,WORKOUT_UI}.md and scripts/context.mjs. Run `node scripts/context.mjs ui` for the compact implementation guide. Its test checks function references.
- Node 24 passed 77 tests directly because npm was unavailable. Verified 64 mirrored files and offline import coverage. Disposable Edge profiles with synthetic data passed seven flows each at 360px dark and 412px light, including search, creation, template and individual replacement, 15 selections, repeated jumps and unequal Duo counts. Spot checks covered Strawberry Matcha and Intense Red. Browser fixtures stayed outside the repository. Physical Android, offline upgrade and deployment unverified. Local work based on e81babf at C:/workspace/setlog-ui.

## 2.0.21 | 2026-12-27 | Mobile UI refresh

- Prepared for manual publication from ui/refresh. Updated APP_VERSION and the offline cache version in js/store.js and sw.js in both runtime trees, plus README.md, tests/duo.test.mjs and docs/CHANGELOG.md. The original UI is tagged pre-ui-2.0.20 locally.
- Verification covers the Node suite and runtime mirror parity. GitHub Pages deployment and the installed Android update remain unverified.

### UI work on 2026-12-27

- Based on b5f10f3 in C:/workspace/setlog-ui. Combine top-level titles and actions, highlight the current tab, widen template previews and align set counts. Restyle History, search and set entry, show the start date and time in Workout options and put chart ranges below the graph. Preserve profile counts, workout logic, storage, themes and the release version.
- Mirrored css/app.css, js/ui.js, js/sheet.js, js/workout-controls.js and js/screens/{workout,progress}.js under setlog/ and root. Updated docs/FEATURES.md, docs/TESTING.md and docs/CHANGELOG.md.
- Node 24 ran the test script directly because npm was unavailable. All 67 passed after regenerating the unchanged theme module with LF endings. Temporary Edge mobile checks used synthetic sessions at 360 and 412 px. Checked six tabs, Duo count isolation, timer, jump list, options timestamp, Solo save, History, Progress range, picker and Muscles. No physical Android, offline upgrade, gesture suite or full restore check for this branch.

## 2.0.20 | 2026-12-27 | Magnifier tracking and highlights

- Use primary touch pointer movement during inspection, retain touchmove fallback and skip duplicate positions. Disable the 150 ms muscle fill transition only while inspecting. Hold delay, zoom, lens creation, placement and confirmation unchanged. Mirrored js/map-controls.js, css/app.css, js/store.js and sw.js under setlog/ and root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- Node 24 passed 67 tests directly (npm unavailable). Temporary Edge touch emulation at 360 and 412 CSS pixels verified a one-pixel lens update before touchmove, transition suppression and restoration, Chest to Abs, Details and confirmed draft add/remove in the actual Create and Edit forms. Checked pinch, pan and swipe at 412. Physical Android, offline upgrade and saving exercises to disk unverified. Release checkout C:/workspace/setlog209release based on 5e52bc8.

## 2.0.19 | 2026-12-27 | Touch release and magnifier startup

- Reproduced touch pointerleave clearing the target before touchend. Limited that cleanup to mouse input and reduced the inspection delay from 380 to 200 ms. Mirrored js/map-controls.js, js/store.js and sw.js in setlog/ and root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- All 67 tests passed directly on Node 24 (npm unavailable). Temporary Edge touch emulation reproduced missing confirmation on 2.0.18. Verified stationary holds and quick taps at 360px, Chest to Abs slides at 412px, assignment writes and Progress details after confirmation. Touchstart to lens insertion measured 384–393 ms before and 204–216 ms after. Physical phone latency, offline upgrade and full exercise save unverified. Release checkout C:/workspace/setlog209release based on 3cdf93b.

## 2.0.18 | 2026-12-27 | Confirm muscle selections

- Quick taps and inspection releases preview a muscle. Progress requires Details and the exercise editor requires an explicit add, change or remove action. Text lists share the pending choice. Cancel or an empty inspection release clears it. Mouse hover stays temporary.
- Mirrored js/anatomy.js, js/map-controls.js, js/screens/muscles.js, css/app.css, js/store.js and sw.js under setlog/ and root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- All 67 tests passed on Node 24 directly (npm unavailable). Temporary Edge checks at 360 and 412 CSS pixels exercised Muscles and MusclePicker, synthetic taps and holds across all views at 100% and 400%, cancel, replacement, role changes, lists and navigation stack. Physical Android gestures, complete exercise save and offline update remain unverified. Release checkout C:/workspace/setlog209release based on b9320c8.

## 2.0.17 | 2026-12-27 | Larger touch magnifier

- Increased the lens from 184 by 154 to 216 by 182 CSS pixels with a 52px caption. Kept 2.5x magnification and adaptive placement. Mirrored js/map-controls.js, css/app.css, js/store.js and sw.js in setlog/ and root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/TESTING.md and docs/CHANGELOG.md.
- All 67 tests passed directly on Node 24 (npm unavailable). Temporary Edge checks at 360 and 412 pixels measured lens and caption dimensions, bounds, registration and 2.5x scale at 100% and 400% map zoom in Progress and editor layouts. Physical Android touch and offline upgrade unverified. Release checkout C:/workspace/setlog209release based on 6c5c5da.

## 2.0.16 | 2026-12-27 | Touch magnifier and exercise editor zoom

- Both exercise forms now clip Front and Back at the panel edges. All muscle maps show a 2.5x magnifier during touch inspection. Placement favors open sides, keeps a stable edge when possible and falls back vertically. Mouse hover and normal taps remain separate.
- Mirrored setlog/js/map-controls.js, css/app.css, js/store.js and sw.js at root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- Node 24 direct checks (npm unavailable). Temporary Edge checks at 360 and 412 CSS pixels used simulated holds at 100% and 400%, measured lens alignment and bounds, verified full-width muscle hits and exercised blank and populated MusclePicker assignments plus pinch dismissal across five theme settings. Physical Android touch, actual hand occlusion, offline upgrades and both Auto appearances remain unverified. Release checkout C:/workspace/setlog209release based on 4e04b60.

## 2.0.15 | 2026-12-27 | Progress zoom clipping

- Moved clipping from the narrow fitted figure to the existing full-width stage in Progress Front and Back. Kept fit, panel height, picker, zoom math, Both and editor unchanged.
- Mirrored setlog/css/app.css, js/store.js and sw.js at root. Updated tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- Temporary Edge component regression at 360 and 412 CSS pixels across five theme settings verified 400% hit testing and selection on both sides outside the prior frame, panel and picker stability, clipping below the figure and zoom reset. Node 24 direct tests used because npm is unavailable. Physical pinch and offline upgrade unverified. Release checkout C:/workspace/setlog209release based on 7511dfb.

## 2.0.14 | 2026-12-27 | Progress muscle picker

- Replaced the nested Front/Back list with four region tabs and a two-column grid. Removed automatic page scrolling. Tap to fit and highlight, then use a shared set-count summary and Details button. Both, the ranked list, assignment editor and saved data are unchanged.
- Mirrored setlog/js/anatomy.js, js/core/muscles.js, js/screens/muscles.js, css/app.css, js/store.js and sw.js to root. Updated tests/map-controls.test.mjs, tests/duo.test.mjs, README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md.
- Node 24 passed 66 tests (npm unavailable). Temporary Edge component checks at 360 and 412 by 710 CSS pixels in five theme settings covered every name, preview, sample count and Details callback. Reviewed dark screenshots. Physical touch, real filtered data navigation, both system appearances and offline upgrade remain unverified. Release checkout C:/workspace/setlog209release based on 1cd57b8. Check origin as GitHub DNS failed during development.

## 2.0.13 | 2026-12-27 | Android launch colors

- On a Galaxy S23 FE with One UI 8.5 the buttons stayed white after 2.0.12. Matched manifest.webmanifest background_color to theme_color (#0b0d11) and declared light and dark support before CSS in index.html. This changes the launch background across themes. It cannot force the system bar color. Preserved standalone mode, app identity, theme selection and storage.
- Mirrored both files plus js/store.js and sw.js under setlog/ and root. Updated README.md, docs/FEATURES.md, docs/CHANGELOG.md and tests/duo.test.mjs.
- Release checkout C:/workspace/setlog209release based on addddde. npm unavailable. Node 24 passed all 65 tests. Runtime parity passed. Temporary Edge localhost probe confirmed both manifest colors, early scheme declaration and page colors across four fixed themes and Auto on dark. Android button strip, launch splash and offline upgrade remain unverified. GitHub DNS unavailable during development.

## 2.0.12 | 2026-12-27 | Android navigation bar

- Set theme_color in setlog/manifest.webmanifest and its Pages mirror to the Dark background for installed browsers that use it behind Android buttons. This static hint applies to light themes too. Page colors, splash background, data and app identity are unchanged.
- Bumped js/store.js and sw.js in both trees and README.md. Updated docs/FEATURES.md, docs/CHANGELOG.md and tests/duo.test.mjs for palette and cache coverage.
- Release checkout C:/workspace/setlog209release based on 09bcd81. npm unavailable. Node 24 passed 65 tests. Edge localhost probe checked the manifest and CSS and page meta colors for four fixed themes and Auto on dark. Physical Android navigation, installed update timing and offline upgrade unverified. GitHub DNS failed during development. Verify origin before assuming deployment.

## 2.0.11 | 2026-12-27 | Muscle identification and preview

- Progress Front and Back show a view-specific name list with independent preview and Details actions. Preview fits the figure and highlights all matching regions. Hover or hold labels use the full stage width and sit opposite the pointer in both maps. No storage, artwork or assignment changes.
- Mirrored runtime files under setlog/ and root include js/anatomy.js, js/map-controls.js, js/core/muscles.js, js/screens/muscles.js, css/app.css, js/store.js and sw.js. Updated README.md, docs/FEATURES.md, docs/ARCHITECTURE.md, docs/TESTING.md and docs/CHANGELOG.md. Regression coverage in tests/map-controls.test.mjs and release pin in tests/duo.test.mjs.
- Node 24 passed 64 tests directly (npm unavailable). Temporary Edge component harness checked 360 and 412 CSS pixels, five theme settings, every list ID and detail callback, mirrored highlights, long labels, 400% hover and fit reset. Physical touch, full navigation, both OS appearances of Auto and offline upgrade remain unverified. Release checkout C:/workspace/setlog209release based on 3152972. GitHub DNS unavailable during development. Check origin before assuming deployment.

## 2.0.10 | 2026-12-27 | Active workout navigation and comparison

- Tap the elapsed-time list or progress bars to jump in displayed order, including folded cards. The first unchecked row is highlighted separately per participating lane. Last time compares two of the latest five sessions for the same exercise and person, including different lengths, notes and set types. Existing touch targets were left unchanged pending user review.
- Runtime paths relative to setlog/ and mirrored at root: js/sheet.js, js/editor.js, js/workout-controls.js, js/core/duo.js, js/core/sessions.js, css/app.css, js/store.js and sw.js. No data model changes. See docs/ARCHITECTURE.md for the interaction flow, docs/FEATURES.md for behavior, docs/TESTING.md for repeatable checks, docs/CHANGELOG.md and README.md for version information.
- tests/workout-ui.test.mjs covers first gaps, skipped and unequal lanes, Solo p2, missing rows and single-session comparison. tests/duo.test.mjs pins 2.0.10. All 63 tests passed with Node 24 directly (npm unavailable). Both runtime trees matched. Temporary Edge harness outside the repository verified Solo p2 light and Duo dark at 360 and 412 CSS pixels with synthetic data, including jump, expansion, skipped counts, cue advancement, separate notes, a missing row and fifth-session selection. Also checked a long clock and date swap in Solo at 360. Physical touch, offline upgrade and the full manual matrix remain unverified.
- Local handoff: release checkout C:/workspace/setlog209release based on 04db600. C:/Setlog has the same update on top of older uncommitted work at e48beb0. Do not stage that whole folder. Check the release checkout and origin before publishing. GitHub DNS lookup failed during development.

## Committed updates from 2.0.5 to 2.0.9

These changes were originally recorded in a working folder at `e48beb0`. The later release history confirms 2.0.5 at `7982ce7`, 2.0.6 at `e2e414d`, 2.0.7 at `49e74c8`, 2.0.8 at `7d140d8` and 2.0.9 at `c8dbf6d`. The documentation handoff was committed at `85b2c8a`.

| Version | What changed | Implementation and regression coverage |
| --- | --- | --- |
| 2.0.9 (2026-12-27) | Save set toggles immediately, validate local copies and keep one previous snapshot. Show recovered counts and save warnings. Commit history and draft removal together. Edge restart, damaged copies, single-copy failure, rollback, retry and stale mirrors checked in Solo and Duo. Physical phone restart and service worker upgrade unverified. | `core/recovery.js`, `db.js`, `store.js`, `editor.js`, `sheet.js`, `screens/workout.js`, both runtime trees and service workers, `tests/recovery.test.mjs`, `tests/duo.test.mjs`, README, feature, data model, testing and release notes |
| 2.0.8 | Muscle totals compare with the preceding period and show distinct training days and last trained date. All time has no preceding period. Six weekly bars follow the selected count and indirect factor independently of the overview range. | `core/muscles.js`, `screens/muscles.js`, `tests/muscles.test.mjs`, [formulas](docs/CALCULATIONS.md) |
| 2.0.7 | Copy the last checked set in one person's exercise into the next empty row or append an unchecked row. Preserve populated rows and leave effort behind. Rest shows elapsed time and overtime with one alert. Changing the target preserves elapsed time. | `core/drafts.js`, `core/duo.js`, `editor.js`, `sheet.js`, `store.js`, `tests/copy-rest.test.mjs`, [data model](docs/DATA_MODEL.md) |
| 2.0.6 | After 850 ms, fold and move a card below unfinished exercises when every participating person finishes. Reopening a set restores relative order. Manual folding, template order and saved order stay independent. | `core/duo.js`, `workout-controls.js`, `editor.js`, `tests/exercise-order.test.mjs` |
| 2.0.5 | Compare valid entries against that person's Previous row. Show load change first, otherwise reps or time. Match normal with normal and failure with failure. Exclude warm-ups, drops, cardio and unmatched sets. Added a README quick start. | `core/drafts.js`, `editor.js`, `tests/live-change.test.mjs` |

Commit `04db600` added deployment from `setlog/` and Node 22 tests under `.github/workflows/`. The old CLAUDE file was removed at `7982ce7`. Deletions of older developer notes and screenshots seen in a separate local copy were absent from the reviewed 2.0.21 commit.

## Committed app and maintenance history

Dates follow Git author dates. The first import is the earliest available baseline. Versions 2.0.1 and 2.0.2 share one commit.

| Date | Version and commit | Implemented change |
| --- | --- | --- |
| 2026-12-26 | 2.0.4 - `e48beb0` | Both muscle maps support hover, hold and slide to identify without selecting, pinch and button zoom from 100% to 400%, pan and reset. See `map-controls.js` and `tests/map-controls.test.mjs`. |
| 2026-12-26 | 2.0.3 - `132f4c2` | Progress and exercise assignment share local SVG figures with Both, Front and Back views, theme colors, keys and role swatches. Preserved 30 group IDs, scoring and assignments. See `anatomy.js`, `anatomy-paths.js`, `pickers.js` and `screens/muscles.js`. |
| 2026-12-26 | Maintenance - `e22c2f3` | Documented runtime ownership, root mirroring, artwork review and testing. Added focused source exports via `scripts/context.mjs`. |
| 2026-12-26 | 2.0.2 - `a317170` | Synchronized Pages and source. Standardized names while retaining IDs and custom edits. Added lower traps, serratus anterior and quadratus lumborum. Revised incline machine press, grip, carry and calf assignments. See `core/seed.js`, `core/targets.js` and `tests/muscles.test.mjs`. |
| 2026-12-26 | 2.0.1 - `a317170` | Added 20 movements for 210 built-ins, including weighted timed carries and holds. Upgrade and restore recognize same-category custom matches, preserve IDs and overrides, and supply referenced built-ins. See `core/backup.js` and `tests/duo.test.mjs`. |
| 2026-12-26 | Maintenance - `ca4230f` | Recorded GitHub publishing instructions and ignored local exports. |
| 2026-12-26 | 2.0.0 - `2b777eb` | Updated `setlog/` while root remained at 1.8.0. Added individual Duo add, replace, remove and restore actions, drag adjustments, collapsible cards, completion counters, extra previous sets and recent notes. Added front and back muscle selection, history and editable roles. Kept schema 2. Added tests and project references. See `editor.js`, `workout-controls.js`, `core/duo.js` and `core/muscles.js`. |
| 2026-12-21 | 1.8.0 - `41ec86e` | Root app added two profiles and shared-phone Duo, exercise charts, Weight + Time, past workouts, linked timing edits, profile-aware imports, second-precision CSV and discard confirmation. Nested source remained at 1.7.0. See [historical notes](DUO-1.8.md). |
| 2026-12-19 | Documentation - `c3a1134` | Cleared the imported root README. |
| 2026-12-19 | 1.7.0 - `381a956` | Imported upstream Setlog in `setlog/` with offline caching, local storage and draft mirroring, workout logging, set types, notes, supersets, templates, rest timers, plate calculator, history, measurements, import, backup, tests and scripts. |

## Artwork studies on 2026-12-26

These commits changed [prototypes](docs/prototypes/) only. The shared runtime map arrived in 2.0.3.

| Commit | Review change |
| --- | --- |
| `3248a1a` | Compared two front and back SVG styles. |
| `6ea3b6c` | Refined Sculpted proportions, boundaries and fiber shading. |
| `7c950a1` | Added a standalone front and back anatomy plate. |
| `3d0969f` | Previewed a simplified phone-size map. |
| `3888c04` | Reviewed leg alignment and bilateral placement of all 30 groups. |
| `989193a` | Compared paired upper-back regions. |
| `b10e6fc` | Refined shoulder blades, rotator cuff and torso. |
| `e3edee1` | Added themeable interaction for all 30 groups. |
| `b229853` | Refined limb and hip targets and enlarged single views. |

## Maintaining this history

On 2026-12-27 the root changelog was added to [agent instructions](AGENTS.md) and all three [context exports](scripts/context.mjs). No app behavior changed.

For each update record the date, version or scope, observable change, affected modules, relevant tests and any unverified paths. Add a commit reference once available. Keep planned work in the [roadmap](docs/ROADMAP.md). Keep personal data and exports out of examples.

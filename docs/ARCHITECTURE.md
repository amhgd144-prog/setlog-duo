# Architecture

Paths below are relative to setlog/js. app.js registers routes. ui.js provides navigation, dialogs and segments. lib.js wraps local Preact and HTM. CSS lives in ../css/app.css.

Workout tab → sheet.js → editor.js → store.js → db.js. Keep editable strings in drafts. core/duo.js extracts each participant at finish. store.js provides profile-filtered sessions to views. workout-controls.js owns interaction helpers.

Exercises → pickers.js → screens/muscles.js → anatomy.js. The SVG and list share group IDs. core/targets.js is a reviewed table keyed by stable seed IDs. core/muscles.js resolves overrides and aggregates sessions. Progress reads saved workouts and derives totals on demand. No duplicate analytics database.

## Exercise selection and navigation (2.0.22)

Use [the compact UI guide](WORKOUT_UI.md) or `node scripts/context.mjs ui` for code locations, profile rules and focused tests. The catalog helpers in core/catalog.js have no store dependencies. The picker holds selected IDs until confirmation. Jump filters live only for the current dialog. No data migration or new storage keys.

## Shared muscle map

`screens/progress.js` opens `Muscles` in `screens/muscles.js`. The exercise editor in `pickers.js` uses `MusclePicker` from the same module. Both pass color and choice controls to `Body` in `anatomy.js`. It mirrors SVG paths, uses `data-muscle` on clickable regions and leaves decorative contours transparent to pointer events. A group may have several paths. Both sides use the same key. Each mounted view attaches map-controls.js to its frame for identification and zoom. The controls consume inspection and drag gestures before they reach the tap handlers. Changing views disposes the controls and resets the camera.

Keep `core/muscles.js` group IDs stable across paths, list controls, `core/targets.js` and backup validation. `anatomy-paths.js` holds the local SVG geometry. Each Body owns its Both, Front or Back view. The paired view is capped at 540px and a single figure at the smaller of 78vh and 820px. See `../css/app.css` for `.anatomy` and the shared `--map-*` theme colors. See `tests/muscles.test.mjs` for group coverage, scoring and catalog tests. Browser checks cover rendering.

## Persistence and delivery

io.js handles file operations. core/backup.js validates JSON before replacement. core/csv.js handles interchange. core/seed.js supplies stable IDs and label refresh rules used during startup and restore. ../sw.js caches the static app. List every new runtime file there and mirror it at the corresponding repository root path.

## Workout navigation and Last time (2.0.10)

- The fixed elapsed-time button and the per-person counters (pinned Duo rings or scrolling bars) in sheet.js call jumpToExercise in workout-controls.js. It reads the visible card order from the workout scroll container and looks up each data-entry by draft entry ID. Repeated exercise IDs can refer to different cards. Keep the fold-toggle button and aria-expanded in sync with useFold. Navigation opens a folded card before scrolling and focuses the title without opening the keyboard.
- core/duo.js supplies exerciseProgress for card summaries, navigation, rings and bars. nextSetIndex returns the first unchecked row or -1. editor.js sets aria-current="step" on that row during active logging. css/app.css uses the lane color with a theme accent fallback. css/journal.css styles all six tabs and both workout sheets. Duo lane colors stay local to each person. See [layout ownership](WORKOUT_UI.md#shared-layout-2027).
- Previous in workout-controls.js passes five earlier sessions from stats(pid) to RecentSessions. Local column indices reset on close. core/sessions.js comparisonRows pairs recorded positions, preserving missing cells. setText uses each entry's category and the current display units. The template-aware Previous column and extra sets remain independent.
- All changes are presentational. No new storage keys, migrations, vendor code or cache assets. See tests/workout-ui.test.mjs and the workout navigation section in TESTING.md.

## Muscle previews (2.0.11)

Only screens/muscles.js in Progress passes browse to Body. In anatomy.js the keyed MapView owns hover. core/muscles.js visibleMuscles filters the group catalog by anatomy-paths.js parts, deduplicating mirrored regions. In 2.0.14 muscleRegions in core/muscles.js partitions these IDs into four display groups. MapView owns the active region. Name buttons reset zoom and pin a preview without scrolling. The summary reuses the ranked count callback. Its single Details button invokes select for the pinned ID. Changing region clears the pin. Keep the region coverage test in tests/map-controls.test.mjs current when adding muscles. The editor uses the default browse=false.

map-controls.js reports the temporary ID and positions the label opposite the pointer. Keep .map-stage positioned and .map-frame static in css/app.css so the absolute label can use the full stage width outside the narrow frame's overflow clip. In Progress and the exercise editor, .map-stage clips the transformed SVG at the panel edges. The narrower .map-frame.single retains the fitted dimensions for gesture math and allows visible overflow. The SVG alone transforms. No preview state is stored.

## Touch magnifier (2.0.16)

map-controls.js creates a pointer-transparent temporary SVG copy on document.body during inspection only. The inverse screen matrix locates the contact point after zoom and pan. The copy uses a 2.5x viewBox with a centered ring. lensBounds constrains it to the visual viewport with an 8px inset, prefers the roomier side and uses vertical space near center. The initial 56px gap may narrow to 44px before switching. Touch end, cancel, pinch and disposal remove the overlay. Mouse hover retains the existing label. No data or assets are added.

## Muscle confirmation (2.0.18)

Each Muscles or MusclePicker screen in screens/muscles.js calls useMuscleChoice in anatomy.js once. Figure taps, grid names, text rows and map-controls.js inspection releases offer a pending key. Only the matching source renders the confirmation bar. Its action is the only caller of the details or role callback. Use the last ID shown under the lens, including null for a gap. Pinch, drag and touchcancel never offer a choice. View, region, profile or editor role changes clear pending choices. No draft or storage changes occur during preview.

In 2.0.19 the touch inspection timer is 200 ms. Chromium can emit pointerleave between pointerup and touchend. Only the mouse pointerleave handler clears hover. Touch release must read the lens target before cleanup, while touchcancel must never offer a choice.

## Inspection tracking (2.0.20)

In map-controls.js, primary touch pointermove updates the lens only in inspect mode. touchmove remains the fallback and owns prevention of native movement. Skip consecutive matching coordinates so the same event pair does not draw twice. The inspecting class on the frame temporarily disables only the SVG muscle fill transition. hide clears the class and last position. Keep the 200 ms hold, placement, lazy lens creation and confirmation flow independent.

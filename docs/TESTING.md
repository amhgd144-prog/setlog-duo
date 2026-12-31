# Release checks

## Scope

Run `node scripts/check.mjs` once after edits. It runs every test and prints totals. For failures, rerun only the named file with `node --test tests/duo.test.mjs` or its equivalent. The sections below are references for specific changes.

Create one scratch directory per run with `fs.mkdtempSync(path.join(os.tmpdir(), 'setlog-'))` or the shell equivalent. Put browser user data and all generated test output there. Save any requested evidence separately. In `finally`, close the browser and server you started, verify the exact scratch path, remove it and confirm removal. If anything remains locked, report its path. Never use a personal browser profile or create test folders in the workspace root.

- Docs and tooling need targeted command, link or output checks. Skip browsers for these and for isolated logic covered by tests.
- For copy and CSS inspect the affected screen at a phone width and any changed breakpoint. Check relevant themes if appearance changes.
- For interactions try the changed path and its cancel or error case. Include both profiles and unequal lanes where relevant.
- For storage, recovery, imports, navigation or offline changes use a disposable browser profile. Check affected reload, upgrade, older data, offline and profile-isolation scenarios. Use synthetic data. Record gaps and distinguish simulated results from device checks.

## Template folders (2.0.36)

Run the full suite including tests/folder-share.test.mjs and tests/recovery.test.mjs. Use a disposable profile. Put three templates and an archived one in a folder. Check Share folder lists three and sends one link. Reopen, paste and try the identical folder file. Expect no add prompt or writes. Change a target, open the old link, cancel with Back, then paste and confirm. Expect one numbered copy. Reopening the same link must skip that copy too. In a fresh profile verify a shared custom exercise is created once. Try a truncated link, a single template, a folder with long notes and an empty folder. Check concurrent imports, a fresh launch from a link and offline reload.

On 2026-12-31 mobile Edge checks at 320px Light and 360px Dark passed with synthetic plans, simulated share and clipboard targets and an injected 12-template file. The three-template link measured 798 characters on loopback. At 412px a fresh profile opened a folder link, saved the three templates after confirmation and started Duo from one. At 390px the worker update from 2.0.35, folder import and offline reload preserved both Duo lanes and running timers. Reused one new definition across two imported templates. Physical Android, installed PWA updates, native file selection and actual receiving apps remain unverified.

## Android Back (2.0.35)

Run `node --test tests/navigation.test.mjs` and the full suite. Start from another site. Open Profile > Settings > History and back through all three. Mix on-screen arrows with Back. Cancel a shared template link. Navigate from a muscle preview through rankings to exercise info and back. Change a template, a past workout and a new exercise. Back should ask, another Back should preserve the edit and explicit Discard should leave the editor.

Start Solo and Duo. Cancel an empty Finish with Back. Open Add exercises > Review > New, back through each layer and verify the selection remains. Add a press, check a set, type unfinished partner reps and start both timers. From History & records return to the workout. Back out of Discard, minimize and resume. Reload offline from a picker, compare draft values and timer deadlines, then check that Back at Workout home reaches the previous site.

On 2026-12-31 disposable Edge 159 mobile profiles passed the workout flow at 360px Duo and 412px Solo with synthetic data. The 360px run also covered the tab, shared link, rankings, template and past workout checks, including two rapid Back calls. At 412px, also canceled Finish offline, saved the session, dismissed the recap and closed the Progress exercise dropdown with Back. Used a separate origin for the previous site because the offline worker serves Setlog for same-origin navigation. Physical Android buttons, system gestures and installed PWA updates remain unverified.

## Finish, backup and weekly trends (2.0.34)

Run the full suite including tests/recap.test.mjs. In a disposable profile, use at least three saved records. Snooze from Workout, check Profile, expire the snooze and cancel sharing. Verify lastBackupAt is unchanged. Complete a full export and confirm both screens dismiss the reminder.

Start Solo with one checked press and one blank exercise. Review should focus the blank card without saving. Finish should omit it. In Duo skip one lane and leave its partner blank. Only the partner should be named. Type valid pending reps and accept them. Compare 35 kg x 11 after 10 for p1 and 35 kg x 12 after 15 for p2. Check independent recaps, PRs and mapped muscles. Open Weekly volume trends, verify 30 rows and confirm the same baseline in Details.

On 2026-12-30 disposable Edge checks passed at 320px Light and 360px and 412px Dark using synthetic records and a simulated share target. At 360px also verified offline Finish with missing plus pending rows, leaving unchecked numbers out, and normal confirmation. At 390px the Update action from 2.0.33 preserved serialized Duo exercises. Reopened offline, saw the correct missing lane, saved both profiles and checked the recap and sole new cache. Some browser launches stalled before the first page load. Retried individually on a fixed loopback port. Physical Android, the installed PWA and actual file storage by a receiving app remain unverified.

## History record sets (2.0.33)

With Epley and kg, log a machine press at 30 kg × 13, then 35 kg × 12, 10 and 8. Open the newer workout. Expect 1RM 49, 46.7 and 44.3 down the right side. Tap the first row's PR badge to see estimated 1RM, weight and set volume. For p2, 70 kg × 12 followed by 75 kg × 10 should show a weight record alone and 1RM 100. Reopen offline.

On 2026-12-30 the component regression reproduced the missing estimate before the fix and passed afterward, including warm-up and Weight + Time exclusions. Disposable Edge profiles passed the steps above with two synthetic workouts per person at 320px Light and 360px and 412px Dark. An initial launch stalled before page load. Retried on a fixed loopback port. Physical Android and installed updates remain unverified.

## Previous values and Add set (2.0.32)

Run `node --test tests/copy-rest.test.mjs` and the full suite. Give p1 a three-set bench template with 91 kg x 8 in row 3, then log only 50 kg x 10 and 52 kg x 9 in a different workout. Give p2 four sets. Verify row 3 is blank for p1 in Solo, rejects an empty checkmark and cannot supply missing reps at Finish. Enter values and add a set. In a two-row Duo template, edit just p1's second weight and add a set for each person. Verify their own visible values copy, p2 still sees their actual third under Previous and the fourth can be added explicitly. Check timer isolation and offline recovery.

On 2026-12-30, disposable Edge reproduced the stale 91 kg x 8 suggestion on 2.0.31. The checks passed on 2.0.32 at 360px dark with Any workout and 412px light with Same template. At 390px a worker update from 2.0.31 kept the serialized Solo exercise draft and checked edit, removed the stale suggestion and recovered offline. Physical Android and installed app updates remain unverified.

## Exercise rankings (2.0.31)

Run `node --test tests/rankings.test.mjs tests/muscles.test.mjs tests/exercise-time-ui.test.mjs` and the full suite. With fresh disposable storage, check the 310 seeds and 793 pairs. In Progress > Muscles open Chest, collapse History, switch people, open Exercise rankings, expand an S entry, open its exercise, return, jump to C and go back. Check the person, expanded entry and collapsed History persist. Tibialis anterior has six visible choices and an empty C. Check long labels on Brachialis / brachioradialis. Reopen offline and confirm Hack Squat appears under S for Quadriceps while Running stays out.

On 2026-12-30, disposable Edge runs passed at 320px Strawberry Matcha, 360px Dark, 375px Intense Red, 390px Auto and 412px Light. The Auto run also hid every rated shin exercise while the screen was open and verified the empty state. A separate 390px upgrade from 2.0.30 used the Update prompt. A custom Bayesian Cable Curl, a hidden press with cleared roles and the serialized active Duo workout survived. Added Tibialis Raise Machine and Weighted Side Plank to that draft and recovered offline with only the new Setlog cache. Installed Android and physical-device testing remain open.

## Desktop templates (2.0.30)

Check saved templates and examples on both sides of the old 700px breakpoint. A disposable Edge profile with three synthetic templates and six examples reproduced overflow at 700, 720, 1024, 1280 and 1920px. After removing the three-column override, all nine cards fit without overflow at those widths plus 320, 360, 412 and 699px. At 1280px the text area grew from 8 to 477px. The 360px screenshots matched byte for byte. Opening a template also passed at 1440px. Two initial local launches stalled before loading. The successful runs used a fixed loopback port and a disposable browser with proxy bypass. Physical devices remain unverified.

## Muscle detail lists (2.0.29)

Run `node --test tests/exercise-time-ui.test.mjs tests/muscles.test.mjs`. The component regression covers section order and initial state, three roles under Direct counting, warm-up exclusion, 17 history entries in one session, Show more, profile switching, workout links and empty history.

On 2026-12-29 disposable Edge mobile layouts at 320px Strawberry Matcha, 360px Dark and 412px Light passed with synthetic data. Select a muscle via Progress > Muscles > Details. Check the three badges, a long exercise name, collapse each heading and reopen in a different order. Expand More exercises, close Direct exercises alone, then reopen it and check the extra entries remain visible. Switch profiles, follow the logged workout and check a never-logged muscle still offers library exercises. An initial browser launch stalled and was retried. Physical phone and installed update unverified.

## History and muscle previews (2.0.28)

Run `node --test tests/history-preview.test.mjs tests/exercise-time-ui.test.mjs tests/recovery.test.mjs` and the complete suite. With disposable data, check both profiles and compare the two dated results with the checked sets. Exercise a renamed template, All, calendar and opening a workout. Check the switch across reloads. Review example and saved template maps, start Duo and open a zero-history muscle's direct exercises. Check the existing charts and active recovery offline.

On 2026-12-29 Edge 159 passed sequential mobile checks at 320px Strawberry Matcha, 360px Dark, 375px Auto dark, 390px Intense Red and 412px Light. Three concurrent launches timed out before loading. Each sequential run used six synthetic sessions per person, three linked to a differently named template. Checked both chart metrics, full Progress, template filter and calendar, switch persistence, direct exercise navigation for never-logged Biceps, template start, Duo timers and offline resume. A separate 360px worker update from 2.0.27 retained the entire serialized Duo draft with both timers, a checkmark and unfinished input. Offline reload used the 2.0.28 cache. Physical Android and installed PWA updates remain unverified.

## Exercise time (2.0.26)

Run `node --test tests/exercise-time*.test.mjs tests/recovery.test.mjs` for focused checks and the full suite before committing. Use disposable storage for these browser checks.

1. Upgrade with a Duo draft, take the app offline, check a warm-up and two working sets for one person and two working sets for the other. Undo, recheck, reload mid-workout and finish. Verify separate intervals, even if the other person checks a set during the interval. Check the [worked example](EXERCISE_TIME.md) and a repeated Solo session.
2. In History compare cards and details, edit a linked start with sync enabled and restore a JSON backup. Verify both profiles retain the same relative offsets. Include old sessions without checkmarks.
3. Compare the existing weight graph and Exercise time. Switch profiles, hide and restore the partner, search and check session counts. Change Warm-ups, select points, open a session and change ranges. A narrower range must drop previous matches outside the range while leaving performed movements available.
4. For physical device verification, update the installed app with an active draft, revisit offline, lock the phone between checks, and test real taps and longer labels.

On 2026-12-29 a temporary Edge 159 harness used synthetic checks at controlled times and local app storage. It updated the worker from 2.0.25 with an unfinished Duo draft, then served no network assets. Offline reloads recovered Duo and p2 Solo. At 360px dark and 412px light, Classic and new UI passed graph navigation, ranges, warm-ups, search and partner visibility. The graph fixture had two records per person. The linked edit and JSON restore kept 6:30 and 8:00. For p1, 6:30 vs 8:30 showed 2:00 shorter and a 7:30 median. History showed two p1 cards and later three p2 cards including a 4:10 Solo repeat and an untimed legacy record. No physical Android or installed PWA test.

## Shared layout (2.0.27)

1. Check a fresh install and upgrades with newUI and classicUI set to either value. Verify a plain Workout background, template totals and no layout switch. Check all six tabs, the History calendar, Exercises sorting, Measure values, Profile totals and both Progress views. With the partner visible choose Duo. Push has five movements and 15 sets. Verify the preview, ellipsis, create and folder controls. Hide the partner and check that only Solo remains.
2. With both people visible, start Duo, rename the workout, check a set and copy it. Add a row for just one person. Compare both ring counts. Open both timers, skip one and check the other. Test overtime, long names, a jump by count and another by elapsed time.
3. Minimize, change theme and resume. Check both lanes, typed values, counts and original timer expiry. Reopen offline and repeat. Verify Solo shows one bar and its own timer.
4. Chart six dated sessions, select a point underneath the other person's fill and open the correct workout. Check previous/next, the range, individual sets, warm-ups and the no-data case. Change theme and check for clipped controls. For release, test the installed app offline after updating.

On 2026-12-29, disposable Edge 159 profiles ran 2.0.27 at 320px Strawberry Matcha, 360px Dark, 375px Auto with dark system preference, 390px Intense Red and 412px Light. With six synthetic linked sessions per person and one measurement, checked all tabs, list and calendar, recent exercises, exercise time, muscle details, hidden-partner Solo, Duo template start, skipping one timer, the jump list and offline resume with unfinished input. A separate 360px upgrade used the Update prompt from Classic 2.0.26. The full serialized Duo draft matched before and after, including both running timers and a completed set. Offline reload used only the 2.0.27 Setlog cache. No physical phone or installed Android update test.

For 2.0.25 on 2026-12-28, real-time Edge checks at 360 and 412 CSS pixels confirmed Classic on first launch, the redesign after enabling and reloading, then Classic after disabling and reloading. Both runs checked Workout, Progress and Duo, including an incomplete weight and running timer.

For 2.0.24 on 2026-12-28 disposable desktop Edge profiles with synthetic records passed the interaction checks at 320px Strawberry Matcha, 360px Dark, 375px Auto, 390px Intense Red and 412px Light. Visual comparison also used 390px Dark. Accelerated screenshot runs sometimes exceeded the database open timeout and displayed the single-copy warning. Real-time reload checks used IndexedDB. File-based tests do not exercise service worker installation or physical phone touch behavior.

## Partner visibility (2.0.23)

1. At 360 and 412 CSS pixels, use two names, different bench press loads and set counts, linked history and a measurement. Start from a backup without `duoEnabled`. Select Person 2, leave an edited workout open and try Hide Duo partner in Profile > Settings. Verify the edit survives. Save or cancel the edit.
2. Leave Person 2's linked workout and muscle details open in different tabs. Select Duo on Workout. Hide the partner and revisit all six tabs. Check that only the primary history, measurements, chart points, muscle counts, weekly bars and contributors remain. Check linked timing, partner links, profile selectors and Duo starts are gone. Both must still show both body views.
3. Check template preview and repeat a workout. Reload offline. Verify CSV export is primary only and full JSON keeps both people. Add Duo partner during a primary Solo workout. Check its entries, the original partner's data and linked workouts. Hiding must be unavailable during a Duo or Person 2 Solo workout.

### Partner visibility stress results, 2026-12-28

Setlog 2.0.23 at 46f3b07 used the same runtime as d1265d6. Temporary desktop Edge scripts clicked the Settings button in disposable profiles. Each profile had 1,000 synthetic workouts (500 per person, including 400 linked pairs), 200 body weight entries (100 per person), distinct names and colors, one shared template and the exercise catalog. The scripts used the stored records directly for comparisons. They did not expand the History list or measure scrolling performance.

- **360px dark and 412px light.** Each completed run used 10 rounds of 100 toggles. Each round mixed 20 spaced clicks, a burst of 79 and one click to restore visibility. The scripts reselected Person 2 between cycles, reloaded offline after hiding or restoring, and restored full JSON twice while hidden. An initial 360px launch stalled before the test and was retried.
- **Drafts.** Each run added 100 toggles during a Person 1 Solo draft. The control blocked 100 attempts during Person 2 Solo and 100 during Duo. The saved drafts and the drafts recovered after offline reload matched the originals, including unfinished weight strings and notes. Combined, the two runs completed 2,200 toggles (1,100 hide/add cycles) and blocked 400 attempts. The write trace during toggles saw only settings and active profile writes.
- **Record integrity.** At 27 checkpoints per run, the scripts compared IndexedDB, the app snapshot and parsed JSON backup against the original fixture. Both profiles, workouts (including links, sets and notes), measurements, exercises and templates matched after sorting records by ID. Settings and metadata were outside this comparison. Visibility was checked separately.
- **Known issue with immediate reload.** A separate 390px light run alternated one click and 31 synchronous clicks, then called location.reload() immediately while offline. The previous visibility setting returned in 0 of 6 single-click trials and 3 of 6 burst trials. Two attempts to show the partner reopened hidden and one attempt to hide reopened visible. All records matched at all 13 checkpoints, including the baseline. The preference issue remains open. This small sample does not estimate normal-use failure rates.

These local probes are outside Git. This follow-up did not cover physical Android devices, power loss, forced closure during a write or an installed upgrade.

## Agent guide and prior evidence

Use `node scripts/context.mjs workout` for a compact lookup. The context and guide tests check source paths, test names and opt-in `--full` exports. Keep generated files out of Git.

| Scope | Evidence | Limits |
| --- | --- | --- |
| Earlier desktop Edge stress checks, 2026-12-27 | Prior session reports recorded no crash in 100- and 500-workout Solo and Duo runs. With all 500 cards loaded, returning to History took a median 217 ms in Solo and 222 ms in Duo. The slowest returns were 482 and 397 ms respectively. | Historical measurements on the recovery-era UI. No committed benchmark or phone timing guarantee. |
| Earlier recovery stress checks | Prior reports recorded four successful forced-close cases, rapid set writes, a 1,000-record JSON restore and Duo isolation. | No physical power loss or interruption in the middle of a database transaction was established. |
| Independent review, 2026-12-28 | On 2.0.20, 2.0.21 and 2.0.22, a temporary Node check compared 1,000 synthetic workout records after JSON export and parse. Two profiles shared timestamps, with distinct loads and 500 records each. Checked per-profile chart points, excluded warm-ups, weighted vs stabilizer totals and the two newest weekly bars against current and previous seven-day totals. | Core functions in memory. Browser storage, UI speed and actual device recovery require separate checks. |

When retesting, report the exact build, browser, viewport, number of saved records per profile and number of visible cards. Test a fresh entry to History and a return after expanding the list separately. On a phone, also check installed updates, launch and navigation colors, background timer alerts, touch tracking and offline reopening. A desktop check cannot establish native phone frame rate.

## Running the suite

From the repository root run `node scripts/check.mjs` on Node 20+. It uses the same test files as `npm test` and works without npm. CI retains the full report. No installation is required.

Run `node scripts/mirror.mjs` to compare runtime paths and bytes both ways. Supply changed paths, for example `node scripts/mirror.mjs setlog/js/store.js setlog/sw.js setlog/css/app.css`, to copy selected files and check all runtime paths. Review any reported differences. The tool never deletes files. Handle intentional removals in both locations. The READMEs are independent.

For artwork changes, check Both, Front and Back at 360 and 412 CSS pixels in Light, Dark, Auto (both system appearances), Strawberry Matcha and Intense Red. Confirm a hip abductor assignment survives switching views and clears from either side. Confirm all 30 group IDs are reachable across the two figures, both sides select the same group, and each selection matches the list in Progress and the editor. Check small adjacent regions, ordinary scrolling and offline reload. Automated seed coverage alone cannot verify anatomical alignment.

In both muscle maps, hover and move away. Hold on Chest and slide to Lats, then release. Check the magnifier follows the finger without covering the contact point, clears on release and leaves assignments and navigation unchanged. Check a normal tap, a quick swipe at 100%, pinch, zoom buttons, panning, reset and switching views while enlarged.

Restore a 2.0.1 catalog and verify the renamed Y-raise retains its ID. Check lower traps, serratus anterior and quadratus lumborum in both the editor and Progress. Confirm the Kelso shrug shows lower traps as secondary. Check a hidden legacy movement still appears in history after re-export.

For catalog upgrades, check an empty install and a schema 2 restore with a custom Reverse Crunch. Verify the custom ID survives, then check a different logging category stays separate. In Exercises, edit Kelso Shrug (T-Bar) and verify Mid back is primary and Grip is stabilizing. Reopen offline and find Supported Split Squat (Dumbbell).

Tests cover core calculations, seed coverage, CSV, backup migration, profiles and offline asset inventory. Browser checks require a separate test profile and sample data.

1. Serve with node scripts/preview.mjs. Open localhost:8080. Use a mobile viewport and verify light and dark themes.
2. Restore a test schema 1 file then a schema 2 file. Verify profiles, exact dates, notes and timed sets after export and restore. Reject damaged input without replacing records.
3. Log four bench sets and a note for one person. Restart from a two-set template. Check extra rows, previous note, history and partner isolation. Add one extra. Verify the template stays unchanged.
4. Drag weight and reps in both directions, type a decimal, scroll vertically, then try row deletion outside the field. Add, replace and remove for one person. Restore through Add back. Check independent timers, folding, progress and cancel discard.
5. Use the example in CALCULATIONS.md. Switch profile, open a muscle, open the workout, edit its date. Assign a custom movement, clear it, and check old session totals.
6. After the service worker activates, reload offline with a Duo session in progress. Check draft recovery, muscle views and completion. Repeat after updating from the prior release at the same URL.

## Workout recovery

Use a disposable browser profile with sample data only. Repeat in Solo as p2 and in Duo with unequal set counts and distinct notes and timers.

1. Check a set and inspect setlog.active immediately. Type an unfinished decimal, wait 250 ms, close and reopen. Verify the resume counts, text, start time, notes and timers.
2. Damage one copy, then both current copies. Verify the intact copy wins first, then the previous snapshot. Block one storage write and verify the warning clears after a successful edit.
3. Force a transaction failure on the p2 history write. Verify no partial history, retry once and check each profile. Restore a stale mirror after finish and discard separately. Verify neither reopens.

## Workout navigation and Last time

Use synthetic Solo p2 and Duo workouts at 360 and 412 CSS pixels. Check light and dark themes.

1. Add enough exercises to scroll. Include unequal lanes, a skipped partner and two instances of one exercise. Tap a progress bar, confirm per-person counts, then jump to the second instance. Repeat from the header after scrolling. Confirm folded cards open, the keyboard stays closed and the draft order is unchanged.
2. Check out of order, undo, add and finish sets. Expect one highlighted first unchecked set per open participating lane, none when complete. Confirm template and saved workout editors have no highlighting.
3. Compare one, two and five earlier sessions. Verify initial dates, switch to the fifth, swap dates and check separate notes, missing rows, warm-ups and timed sets. Check a long workout clock during rest. Confirm no horizontal overflow and verify Close and Cancel.

## Progress muscle previews

Check that Both has no picker. Across the four regions Front has 20 unique names and Back has 19. Check the longest arm names and all seven front leg buttons at 360 and 412 CSS pixels. No inner scrolling or page jump should occur when tapping a name. Hover or hold a long name at 100% and 400%. Verify the label fits and both sides highlight. Pan away and tap a name to restore fit. Inspect a different muscle, release to replace the preview, then cancel. Verify the preview count matches the ranked list and Details opens the highlighted muscle with the selected person, period and count. Switch regions and views and confirm preview resets. Repeat in the editor to verify only its assignment list appears.

## Progress and exercise editor zoom bounds

At 360 and 412 CSS pixels, record the Front frame width, stage height and region tab position at 100%. At 400% use elementFromPoint to find a selectable muscle on each side beyond the original frame but within the stage. Verify both preview the correct muscle and Details opens it, the stage height and tab position stay fixed and the figure cannot cover the tabs. Reset to the original fit and repeat on Back.

Repeat in Create and Edit. At phone widths verify the lens measures 216 by 182 CSS pixels, keeps a 52px caption and magnifies at 2.5x. In Both, Front and Back hold near shoulders, feet and each screen edge. At 100% and 400% slide across a boundary and check the name, ring and highlight track the touched point. Verify release, cancellation, pinch and view changes dismiss the lens without changing assignments. Then tap and confirm to assign and remove a muscle. Confirm mouse hover shows the text label alone.

## Release and confirm

On Progress, Create and Edit, test Both, Front and Back at 100% and 400%. Quick tap twice on different targets. Only the latest name should appear with Cancel and an explicit action. Hold and slide, then release on a muscle, then on a gap. Verify replacement and clearing. Cancel, pinch and pan must not commit. Try the ranked list, grid and editor list. Confirm Details opens the correct profile and muscle. For an existing and an empty assignment, verify Add as Primary, Change to Secondary and Remove Secondary each take one explicit confirmation. Check that switching view, profile or role clears stale actions.

## Browser touch event order

Use browser touch emulation or a touchscreen in addition to synthetic events. Trace touchstart, pointerup, pointerleave and touchend on the frame. Hold Chest for over 200 ms, slide to Abs and lift. The lens must survive touch pointerleave until touchend. Check Abs is pending, then confirm Details or Add as Primary. A short tap should preview without the lens. Mouse pointerleave still clears hover.

## Fine motion during inspection

In Progress, Create and Edit at 360 and 412 CSS pixels, use browser touch input. Hold Chest, move one CSS pixel and verify the lens viewBox updates before the first touchmove. Slide to Abs and check the muscle fill transition is disabled. Release, verify the usual 150 ms transition returns, and confirm the expected action. Also check swipe, pinch, pan and cancellation without committing.

## UI refresh branch

At 360 and 412 CSS pixels, check all six tabs in each palette. Verify the active tab, page actions, template names and set counts fit. Open a three-set Duo template. Check one set and verify only its profile advances and starts resting. Tap the progress bar to jump and open Workout options to check the date and start time. Confirm both participants can reach Add set and Copy last set. Save a separate Solo session, compare History with the plotted weight and switch date ranges below the chart. Check that the range remains available with no matching points.

## Exercise selection and workout navigation (2.0.22)

Run `node scripts/context.mjs ui` for file and test paths. Use a disposable profile with synthetic data at 360 and 412 CSS pixels.

1. In Exercises, scroll far down and type `bp bb`. Check the list starts at the first barbell match, with the correct result count. Choose Back, clear the text and verify Back remains selected. Select Cardio, then All. Try both profile names, each sort and Show hidden exercises.
2. Give each person different history. With p1 active, choose p2 above Add exercises in Duo. Confirm the subtitle, Recent rows and session counts belong to p2. Select a Recent item and check its alphabetical copy shares the same number. Pick two more across different searches. Remove the middle item in Review and verify renumbering. Clear an empty search and add. Expect two cards in order, p1 skipped on each and the target reset to Both.
3. Remove the last selection, cancel another selection and confirm no cards were added. Test a long custom name and at least 15 selections. The review list should scroll with Add in reach. Create a new exercise from an empty search. Test Solo p2 and a shared template. Shared replacement picks one item immediately. Individual replacement still asks for confirmation before changing either lane.
4. Make one Duo card 3/3 and 1/2. Skip one participant on a second card and both on a third. Complete a fourth. Compare folded summaries and All with Remaining. Only fully skipped and completed cards drop out. Jump to a second instance of an exercise, check keyboard focus on its title and confirm the original draft order. Finish the remaining work and check the empty state. Repeat in Solo.

See the earlier sections for release, offline update and device checks.

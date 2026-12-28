# Exercise selection and workout navigation

Run `node scripts/context.mjs ui` for this guide. Read the project instructions and current change history before editing. Paths in the tables start at `setlog/js/`.

## Layout switch (2.0.25)

Profile > Settings > Appearance > **Use new UI** calls setSetting('newUI', value). Default false means Classic. On load and restore, applyData ignores the previous classicUI key because 2.0.24 could save false without any user choice. The same draft, history, filters and timer timestamps feed both layouts. No separate data store or restart. Keep new layout CSS in setlog/css/journal.css, after app.css and in the service worker. Only default dark and Auto dark receive navy overrides.

| File | Functions | Behavior to preserve |
|---|---|---|
| `screens/profile.js` | `SettingsScreen` | #set-new-ui uses the normal settings write. Theme and partner visibility are independent. |
| `app.js` | `applyTheme` | data-journal on the root gates the tab bar. Screen variants journal-home and journal-progress scope the page styles. |
| `screens/workout.js` | `WorkoutTab`, `TemplateCard`, `TemplateSummary`, `ClassicTemplate` | Share the preview button, menu and recency. Template names choose local equipment icons, with a dumbbell fallback. No artwork field is stored. |
| `core/templates.js` | `templateOverview` | Sum planned rows across all resolvable entries including repeats. Shorten common equipment suffixes only in the first three preview names. |
| `sheet.js` | `ParticipantRest`, `DuoRestPill`, `restText` | New Duo and classic use the same per-person rest calculation and dialog. Keep the timer separate from the jump button. |
| `workout-controls.js` | `ProgressBars` | With renderRest, render two pinned rings with independent counts. Without it, use scrolling bars. Zero sets leave the ring empty. |
| `screens/progress.js` | `ExerciseGraph` | Keep selection and workout links in both layouts. In the new chart use a fill only for connected multi-point series. Keep polygon and polyline transparent to pointer events. |
| `core/progress.js` | `pointsFor`, `chartDates` | Monthly labels represent dates, never extra observations. Retain one point per session or one per individual set. |

## Find and add exercises

| File | Functions | Behavior to preserve |
|---|---|---|
| `core/catalog.js` | `filterExercises`, `matchExercise` | Combine body part with all search terms. Normalize accents and punctuation. Match `bb`, `db` and `kb` as standalone abbreviations or full equipment terms so `bb` excludes Dumbbell. Only the library can include hidden exercises. |
| `screens/exercises.js` | `ExercisesTab` | The library owns sorting and hidden exercise visibility. Changing either, the query, body part or profile returns to the first result. |
| `pickers.js` | `ExerciseFilters`, `NoExercises`, `exerciseSubtitle` | Both screens show the filtered count, body part and logging format. Use loggedFields, distinguishing added weight from assistance. Clear search keeps the body part. Clear filters also resets it. |
| `editor.js` | `WorkoutEditor`, `DuoLane` | Pass the intended profile to the picker for Solo or individual Duo changes. Adding for one skips the other on the new cards. A successful add resets the target to Both. |
| `pickers.js` | `pickExercises`, `Picker` | Use the target profile for recent exercises and counts. **For both** uses the active profile. Shared replacement and templates omit the target subtitle. Single select returns one ID immediately. Cancel returns `undefined`. |
| `core/catalog.js` | `recentExercises`, `toggleSelection` | Recent takes up to six distinct visible exercises from newest-first workouts. A shortcut and its catalog row share one ID and one position. Deselect and reselect to move it to the end. |
| `pickers.js` | `SelectionBar`, `ExerciseRow` | Review lists selected exercises in tap order across searches. Removing one renumbers both views. Add returns the remaining IDs in order. Selection stays local to the picker. |
| `store.js` | `workoutsFor`, `allSessions`, `addEntries` | Pass the same profile to both history lookups. Each person's previous sets determine their own starting rows. |

## Jump to a workout card

| File | Functions | Behavior to preserve |
|---|---|---|
| `sheet.js` | `WorkoutSheet` | Elapsed time, rings and classic bars open the same list. |
| `workout-controls.js` | `jumpToExercise`, `JumpDialog` | Read displayed card order. Match by draft entry ID because a movement can repeat. All opens by default. Changing the filter remounts the list at the top. A jump expands the chosen card and focuses its title. |
| `core/duo.js` | `exerciseProgress`, `hasRemainingSets` | Omit skipped participants. Any participating lane with zero sets or unfinished sets keeps the card in Remaining. All includes fully skipped and finished cards. |
| `workout-controls.js` | `CardProgress`, `useFold` | Jump rows and folded cards share per-person counts. Show a check only when all sets are done and the total is positive. Keep the 850 ms completion delay and original draft order. |

## Verify

- Styles live in `setlog/css/app.css`. Check `.exercise-filters`, `.selection-bar`, `.jump-item` and `.fold-toggle` at 360 and 412 CSS pixels.
- Run `node --test tests/catalog.test.mjs tests/workout-ui.test.mjs tests/context.test.mjs tests/journal.test.mjs tests/recovery.test.mjs`. See `docs/TESTING.md` for browser and release checks.
- Test a different active profile, unequal Duo sets, a skipped lane, repeated cards and review after an empty search. Mirror runtime edits at the repository root and keep offline assets in `sw.js` current.

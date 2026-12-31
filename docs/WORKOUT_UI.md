# Exercise selection and workout navigation

Run `node scripts/context.mjs ui` for this guide. Read the project instructions and current change history before editing. Paths in the tables start at `setlog/js/`.

## Template sharing (2.0.36)

In screens/workout.js, folderMenu receives the visible sorted templates and an archived count for removal. Only visible members enter shareFolder. Both link types go through offerSharedLink from the Templates menu and app.js. Keep isShareHash in sync with ui.js so opening a link in the running app consumes only one Back step. The folder preview can be dismissed without writing. See [exchange rules](DATA_MODEL.md#template-folder-exchange-2036).

## Android Back (2.0.35)

The app shell calls `installBackNavigation` in ui.js once. Browser entries contain only `setlogDepth`. Navigation, modal and inline dismissal events update that depth together. An in-app close uses history.go and consumes its own popstate. The handler also removes stale steps on reload or Forward. Keep destructive confirmations on the common modal stack so one Back cannot cancel the question and close the underlying workout.

Register inline previews with `useBackDismiss` and edited screens or full-screen forms with `useLeaveGuard`. See anatomy.js, pickers.js and screens/progress.js. In editor.js push exercise info directly from the sheet. This records the running workout ID in memory and allows pop to restore that session. A manual resume clears the return path. See tests/navigation.test.mjs and [browser checks](TESTING.md#android-back-2035).

## Finish and review (2.0.34)

The active sheet passes its scroll container to finishFlow. Use unloggedExercises with the actual pending row references so template hints stay blank. Review uses revealExercise on the first missing entry ID. Keep intentionally skipped lanes out of the dialog. Recap is shared by Solo and the selected saved Duo participant. Use allSessions(undefined, profileId) and the saved workout, never the current tab's profile. Workout home hides BackupReminder while a draft is active.

## Shared layout (2.0.27)

All six tabs use one layout. Keep theme tokens, the tab bar, page headings and flat start panel in setlog/css/app.css. Regenerate js/core/themes.js with node scripts/themes-from-css.mjs after color changes. Keep shared selectors and screen-specific styles in setlog/css/journal.css after app.css. Both are cached. Dark and Auto dark share the navy palette across screens, dialogs and sheets. On load and restore, store.js ignores both retired layout flags.

| File | Functions | Behavior to preserve |
|---|---|---|
| `screens/profile.js` | `SettingsScreen` | Theme and partner visibility remain independent. No layout control. |
| `app.js` | `applyTheme` | Keep the root theme and browser colors in sync. The journal variants on Screen scope each tab’s styles. |
| `screens/workout.js` | `WorkoutTab`, `TemplateCard`, `TemplateSummary` | Share the preview button, menu and recency. TemplateMap uses the shared figures and plannedEngagement. Recompute on template and exercise updates. The figures pass taps through to the preview button. No artwork field is stored. |
| `anatomy.js` | `TemplateMap`, `Figure` | Static front and back figures share paths with the interactive maps. |
| `core/muscles.js` | `plannedEngagement`, `heatLevel` | Exclude warm-ups from planned engagement and scale per template. |
| `core/templates.js` | `templateOverview` | Sum planned rows across all resolvable entries including repeats. Shorten common equipment suffixes only in the first three preview names. |
| `sheet.js` | `ParticipantRest`, `RestPill`, `restText` | Duo has two timers and Solo has one. Both use the same rest calculation and dialog. Keep the timer separate from the jump button. |
| `workout-controls.js` | `ProgressBars` | With renderRest, render two pinned rings with independent counts. Solo uses a scrolling bar. Zero sets leave the ring empty. |
| `screens/progress.js` | `ExerciseGraph` | Keep selection and workout links. Use a fill only for connected multi-point series. Keep polygon and polyline transparent to pointer events. |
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
| `sheet.js` | `WorkoutSheet` | Elapsed time, Duo rings and the Solo bar open the same list. |
| `workout-controls.js` | `jumpToExercise`, `JumpDialog` | Read displayed card order. Match by draft entry ID because a movement can repeat. All opens by default. Changing the filter remounts the list at the top. A jump expands the chosen card and focuses its title. |
| `core/duo.js` | `exerciseProgress`, `hasRemainingSets` | Omit skipped participants. Any participating lane with zero sets or unfinished sets keeps the card in Remaining. All includes fully skipped and finished cards. |
| `workout-controls.js` | `CardProgress`, `useFold` | Jump rows and folded cards share per-person counts. Show a check only when all sets are done and the total is positive. Keep the 850 ms completion delay and original draft order. |

## Verify

- Styles live in `setlog/css/app.css`. Check `.exercise-filters`, `.selection-bar`, `.jump-item` and `.fold-toggle` at 360 and 412 CSS pixels.
- Run `node --test tests/catalog.test.mjs tests/workout-ui.test.mjs tests/context.test.mjs tests/journal.test.mjs tests/recovery.test.mjs`. See `docs/TESTING.md` for browser and release checks.
- Test a different active profile, unequal Duo sets, a skipped lane, repeated cards and review after an empty search. Mirror runtime edits at the repository root and keep offline assets in `sw.js` current.

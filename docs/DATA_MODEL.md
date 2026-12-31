# Persistence and migration

Seed version 4 (2.0.31) adds 100 exercises to version 3. Use missingSeeds on load and on restore. A same-name, same-category custom exercise keeps its ID and suppresses the new seed unless a backup references the built-in. Never transfer grades by name. Rankings use bundled data keyed by original exercise ID and muscle key. No grade data enters IndexedDB or backups. The schema and existing exercise IDs are unchanged.

Schema 2 in 2.0.2 accepts three more role keys (`lowerTraps`, `serratus`, `ql`). Older builds reject backups that explicitly use these keys. Original seed names determine IDs even after a label change. A hidden exercise remains available to historical entries.

IndexedDB holds exercise definitions, templates, workouts, measurements and key-value settings. The active workout also has a localStorage recovery copy. Do not change storage names during an upgrade.

- JSON schema 1 records without a profile migrate to p1. Schema 2 keeps p1 and p2. Shared exercise IDs and templates are independent of display names. Keep IDs stable.
- Active Duo entries contain byProfile.p1 and byProfile.p2 lanes. A skipped lane remains editable via Add back. It is excluded from progress and the finished workout. Solo entries have sets directly.
- Saved weights use kg, distance km and durations seconds. Date fields are epoch milliseconds. CSV uses local time to seconds. Use JSON for a full restore. A saved category on a historical entry preserves the original logging format.
- Optional exercise.muscles maps group IDs to 0 primary, 1 secondary or 2 stabilizer. Missing uses built-in defaults by ID. An empty object intentionally clears all roles. Optional increment is a positive number in the displayed weight unit, default 2.5. These fields are shared. Session notes belong to individual entries.
- Validate before replacing. Keep fixtures for both schemas. Test old categories, unknown exercises, invalid roles, missing fields and round-trip export. Changes in classification affect derived views only.

Active rest timers may include expired=true after the one-time alert. Older timers without this flag still count down. Elapsed time uses the original start timestamp. No rest measurements are added to completed workout records.

## Template folder exchange (2.0.36)

Folder links use a URL fragment with a versioned JSON object containing a name and an array of compact templates. The prefix after #folder= is z for deflate or j for uncompressed JSON, followed by base64url. Above 3,500 link characters, Setlog offers the same link in one text file. Limits are 200 templates and 1 MiB of expanded JSON. The legacy #template= format is unchanged.

The folder transfers set types, kg, reps, km, seconds, RPE, rest overrides, notes, focus and superset groups. Match built-ins by ID and logging category, then match names with the same logging category. Reuse each missing custom definition across the batch. As in individual links, new definitions carry name, category and body part. Pinned notes, increments, custom muscle roles, sessions and profile data stay local.

The store assigns new template and superset IDs and saves templates and missing definitions together using IndexedDB add. Existing folder names including empty and archived folders are reserved. Folder membership derives from template.folder. No change to the database version, backups or CSV.

## History previews (2.0.28)

The shared optional setting `kv.settings.historyTrends` defaults to true. Only explicit false hides the graphs. Existing settings persistence and schema 2 JSON include it. The filter is local view state keyed to the selected profile. It reads saved workout.templateId and never writes inferred links. Trend points, direct exercises and planned engagement are derived on demand. No changes to workouts, templates, exercise definitions, drafts or CSV.

## Exercise time (2.0.26)

Optional `set.completedAt` holds epoch milliseconds at the validated checkmark. Unchecking removes it. Both recovery copies and schema 2 JSON carry this field. The saved set normally has no `done` flag. Untimed legacy sets and unchecked rows accepted at Finish have no timestamp. No migration, new database, interval field or CSV change. Templates, repeat and copy start fresh. Keep `set.t` for entered duration in seconds.

History edits restore timestamps by entry ID, exercise ID and set ID. Shift them by the change in workout start, independently for a linked record only when requested. A shortened end can exclude an interval without deleting its timestamps. See [exercise timing](EXERCISE_TIME.md).

## Retired layout preferences (2.0.27)

On load and restore, applyData drops both `kv.settings.classicUI` and `kv.settings.newUI` from the in-memory settings regardless of value. No database rewrite is needed. New JSON snapshots omit both keys. Theme, partner visibility, schema 2, CSV and draft recovery are unchanged.

## Partner visibility (2.0.23)

`kv.settings.duoEnabled` defaults to true. Only explicit false hides p2. On hide or load, constrain the active profile to p1 without changing record ownership. A recovered Duo or p2 Solo draft takes priority over a conflicting hidden setting. The schema stays at 2. JSON retains the setting, both profiles, linked IDs and all saved records. Visibility only affects the choice of CSV export in Settings.

## Active workout recovery (2.0.9)

The current draft uses IndexedDB kv.active and localStorage setlog.active. Validate before normalizing, choose the newest usable updatedAt and keep the typed strings. If both fail, try kv.activePrevious, the last valid snapshot for the same workout. Legacy Solo defaults to p1. Older partial Duo lanes can be filled only after intact copies have been tried.

Draft writes wait for previous retries. Finish writes all eligible profiles and removes both database snapshots in one transaction. Discard uses the same transaction without adding history. The most recently closed ID in kv.closedActive and existing history IDs exclude stale mirrors after a crash during cleanup. These keys stay local and are excluded from JSON exports. Clearing site data removes recovery copies.

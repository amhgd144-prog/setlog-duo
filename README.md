# Setlog Duo 2.0.36

An offline workout tracker for one or two people sharing a phone. This fork builds on [Setlog](https://github.com/laurinlibossek/setlog).

[Open Setlog Duo](https://amhgd144-prog.github.io/setlog-duo/)

## What you can do

- Log Solo or Duo workouts with templates, previous sets, and rest timers.
- On Workout, tap **⋯** next to a folder and choose **Share folder**. Send all its active templates in one link or file. [How to import a folder](docs/FEATURES.md#sharing-template-folders).
- Review missed exercises before finishing, then compare best sets and muscle distribution.
- Review sessions and a calendar in History, or log a past workout.
- Explore exercise trends and compare weekly sets with your average in Progress > Muscles. Open a muscle to review its role in each logged exercise and collapse or expand the three lists.
- Search the exercise library and view details, records, notes, and history.
- Track body and circumference measurements over time.
- Back up your log from the reminder on Workout or Profile.
- See weekly stats, records, calculators, and backup options in Profile.

## Get started

Open Setlog Duo using the link above. On Android, use Chrome's **Add to Home screen** → **Install** to add it to your phone.

## Your first workout

1. Start a workout in Solo or Duo. Choose a template or add exercises as you go.
2. Enter weight and reps or time, then tap the checkmark after each set. In Duo, each person has their own sets and rest timer on the same phone.
3. Finish the workout to save it. Open History to review it or Progress to see exercise trends and muscle activity.

- Workout templates show planned muscle engagement on the front and back. Open a muscle's Details in Progress to find direct exercises, including ones you have never logged. In History, filter by a linked template or open a session for best-set graphs. Turn them off in **Profile > Settings > Appearance > History exercise graphs**.

- Check each working set as you finish it. History shows the time from your first checkmark to your last for each exercise. Compare sessions under **Progress > Exercises > Exercise time**. See [how timing works](docs/EXERCISE_TIME.md).

- Training alone? Choose **Profile > Settings > Profiles > Hide Duo partner**. Use **Add Duo partner** there to bring back Person 2 and their history.

- Next time, look under **Previous** as you log. Going from 60 kg × 10 to 60 kg × 12 shows **+2 reps**. If the weight changes, you’ll see the weight difference instead.

## Data, backups, and limits

- Your workouts stay in this browser on this device. Export a JSON backup in Profile → Settings before changing phones or clearing browser data.
- Phone and desktop data are separate. Keep regular JSON backups private.
- Restore JSON only if needed: restoring replaces local data. Never clear site data to update.


## Android and updates

Use the Android Back button or gesture to close the top dialog, return to the previous screen or minimize a running workout. Tap the workout bar to resume. Back at Workout home leaves Setlog.

1. Finish any open workout and export a JSON backup from Profile → Settings. Keep it private.
2. Keep the same site address. This repository tracks the Pages runtime at the root as well as the source in `setlog/`. When publishing manually, extract only the Pages archive into the published directory. Keep index.html and sw.js together. Never publish personal files.
3. Open your usual HTTPS address online in the same Chrome profile. Accept Update if offered. Close all Setlog windows and reopen. For a first install use Chrome → Add to Home screen → Install.
4. Check both profiles. Only restore JSON if needed, since restore replaces local data. Never clear site data to update.
5. Turn on airplane mode, close and reopen, then check History and Progress → Muscles before leaving home. Keep regular JSON backups. Phone and desktop data are separate.

## License

Distributed under the [MIT License](LICENSE).

## For developers

For desktop testing run `node scripts/preview.mjs` and visit http://localhost:8080. This serves only `setlog/`. See [release checks](docs/TESTING.md) for the test commands. No npm install needed.

### Project guide

The static app lives in `setlog/`. No build step is needed. See [LICENSE](LICENSE).

Start with [AGENTS.md](AGENTS.md) and the [agent guide](docs/AGENT_GUIDE.md) to find a feature, its code and tests. Check [current behavior](docs/FEATURES.md) and [open questions](docs/ROADMAP.md) before planning. See [architecture](docs/ARCHITECTURE.md), [data compatibility](docs/DATA_MODEL.md), [calculations](docs/CALCULATIONS.md), [testing](docs/TESTING.md) and [release notes](docs/CHANGELOG.md). DUO-1.8.md and docs/upstream/ are historical references.

### Starting a new session

The source of truth for runtime edits is `setlog/`. Tests and preview use it. Mirror runtime changes to the corresponding root paths for Pages. Keep this README separate from `setlog/README.md`. A local ZIP or generated text export can be stale. Check the working tree and remote before editing.

The current release has 310 built-ins and 30 muscle groups. Progress > Muscles > Details > Exercise rankings shows rated options for muscle growth, even before the first workout.

For exercise search, picking, or workout navigation, run `node scripts/context.mjs ui`. It prints the [workout UI guide](docs/WORKOUT_UI.md) with file paths, function names, behavior and focused tests. Update that guide when these flows change.

For a portable subset run `node scripts/context.mjs muscles > Setlog_Source.txt` from the project root. Substitute `workout` or `backup` for those topics. Regenerate after changes. The script prints selected files only. Keep the generated copy out of Git.

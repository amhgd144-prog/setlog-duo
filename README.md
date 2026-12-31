# Setlog Duo

**Track strength workouts on your own or with a training partner on one phone.** Setlog Duo works offline after the first load. You can start without an account, and your training log stays on your device.

**[Open Setlog Duo](https://amhgd144-prog.github.io/setlog-duo/)** · [Log your first workout](#log-your-first-workout) · [Back up your data](#back-up-your-data) · [Release notes](docs/CHANGELOG.md)

<p align="center">
  <img src="docs/readme-workout.png" width="32%" alt="Workout screen with Duo selected and example Push, Pull and Legs routines">
  <img src="docs/readme-duo.png" width="32%" alt="Alex and Sam logging bench presses at different weights with separate rest timers">
  <img src="docs/readme-muscles.png" width="32%" alt="Front and back muscle maps showing Alex’s training volume over the last seven days">
</p>

In the example above, Alex benches **72.5 kg for 9 reps**. That’s one more rep than last time. Sam benches **50 kg for 10** and has 57 seconds of rest left. Both can check off sets on the same screen, and each gets a separate workout history.

## Log your first workout

1. **Choose Solo or Duo** on the Workout tab. Solo logs for the selected person. Duo puts both people under each exercise.
2. **Pick a routine.** Try **Push** under **Examples**, preview the exercises and tap the start button. Or choose **Start an empty workout** and add exercises as you go.
3. **Check off each set** as you finish it. Enter the weight and reps or time. Next session, the **Previous** column shows what you did last time.
4. **Tap Finish** to review missed exercises and save. Open **History** for the full session or **Progress** to see how your lifts change over time.

**Training together?** Choose **Both** or a person’s name before adding exercises. Sam can switch to dumbbells or do an extra set while Alex sticks to the original plan.

**Training alone?** Go to **Profile → Settings & data → Profiles → Hide Duo partner**. You can bring the second profile and its history back with **Add Duo partner**.

## Explore your training

| What do you want to know? | Where to look |
| --- | --- |
| What did I lift last time? | **History** shows sets, notes and personal records. Filter by template or use the calendar to find a session. |
| Am I getting stronger? | **Progress → Exercises** charts a lift across sessions. Select a point to inspect the workout behind it. |
| Which muscles did I train this week? | **Progress → Muscles** maps your sets across 30 muscle groups. Pick a muscle to see six weeks of volume and which exercises contributed. |
| What else could I do for this muscle? | Open a muscle’s **Details → Exercise rankings** for S–C ratings and the reasoning behind each reviewed exercise. Browse all 310 built-in movements or create your own in **Exercises**. |
| How long did an exercise take? | **History** shows the interval from the first to the last checked working set, including rest. Compare sessions in **Progress → Exercises → Exercise time**. [How timing works](docs/EXERCISE_TIME.md) |
| How are my measurements changing? | **Measure** tracks body weight and circumferences over time. **Profile** shows weekly goals, streaks and records. |

## Share a routine

On **Workout**, open the **…** menu beside a folder and choose **Share folder**. Send a link or file with all its active templates. The recipient can preview the plan and save a copy. Later edits stay on each device.

Your workout history and profiles stay private. **Anyone with the link or file can read the plan and its notes**, so check them before sending. [How to share and import folders](docs/FEATURES.md#sharing-template-folders)

## Use Setlog offline

[Open the app](https://amhgd144-prog.github.io/setlog-duo/) while online. You can use it in a browser or install it on your phone.

- **Android** — In Chrome’s menu, choose **Install app** or **Add to Home screen → Install**.
- **iPhone** — In Safari, choose **Share → Add to Home Screen**. Open the new icon before logging your first workout. The installed app can have separate storage from Safari.

Open your chosen version online once, then try reopening it in airplane mode before heading to the gym. To update, reopen it online and accept **Update** if offered. Keep your site data intact.

<details>
<summary>What if I leave a workout halfway through?</summary>

On Android, Back minimizes a running workout. Tap the workout bar to return. If the app closes unexpectedly, reopen **Workout** and tap **Resume workout** when the saved session appears.

</details>

## Back up your data

**There’s no automatic sync between devices or browsers.** Make a backup regularly and before changing phones or clearing browser data.

1. Open **Profile → Settings & data → Back up now**.
2. Save the JSON file somewhere private off your phone. It includes both profiles, even a hidden partner, and shared templates.
3. To move your log, open Setlog on the new device and choose **Profile → Settings & data → Restore from backup**.

> [!WARNING]
> Restoring replaces all Setlog data on the receiving device. Back up any workouts there first. To send someone a routine, [share a template or folder](#share-a-routine) instead.

## For developers

<details>
<summary>Run locally, test and contribute</summary>

Run these commands from the repository root with Node.js. No dependency installation or build step is needed.

```sh
node scripts/preview.mjs
```

Open [localhost:8080](http://localhost:8080). The preview and GitHub Pages both serve `setlog/`. Edit that directory and [sync the root runtime mirror](docs/TESTING.md#running-the-suite). The two READMEs are separate.

```sh
node scripts/context.mjs
node scripts/check.mjs
```

The first command reports the version and lists topics. Add a topic such as `workout`, `muscles` or `backup` to find related files and tests. The second runs the full suite. See [browser checks](docs/TESTING.md#scope) for affected interactions.

- [Contribution instructions](AGENTS.md) · [Code guide](docs/AGENT_GUIDE.md) · [Architecture](docs/ARCHITECTURE.md)
- [Feature reference](docs/FEATURES.md) · [Calculations](docs/CALCULATIONS.md) · [Data compatibility](docs/DATA_MODEL.md) · [Roadmap](docs/ROADMAP.md)

For a local handoff, use `node scripts/context.mjs muscles --full > Setlog_Source.txt`. The workout and backup topics also support full exports. Use `ui --full` for the workout UI guide. Keep generated exports and personal data out of Git.

</details>

Setlog Duo is a fork of [Setlog](https://github.com/laurinlibossek/setlog) and is distributed under the [MIT License](LICENSE).

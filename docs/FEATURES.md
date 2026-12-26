# Shipped behavior

The muscle map and list cover 30 groups. Quadratus lumborum is a deep muscle shown approximately on the lower back. Use Exercises → More options → Show hidden exercises to review retired entries. Hiding keeps their workout records and IDs intact.

In Progress → Muscles and the exercise editor, Both shows the two figures together. Choose Front or Back for a larger target. For example, assign Hip abductors on Front, switch to Back to see the same assignment and tap again with the same role to clear it. Wrist flexors are on the front and extensors on the back. Either side selects the same group. Upper chest and Chest are separate. The color key and assignment swatches follow Auto, Light, Dark, Strawberry Matcha and Intense Red. The list remains available for small targets.

Hover to see a muscle name. On a touchscreen hold for about 0.4 seconds, then slide to identify muscles. Release to dismiss without opening details or changing assignments. A quick tap still selects. Pinch or use − and + to zoom between 100% and 400%. Drag to pan while enlarged. Tap the percentage or change views to reset. At 100% a quick swipe scrolls the page.

The overview supports Weighted, Direct, Indirect and Stabilizer counts over 7, 14, 30 or 90 days or all time. The ranked list and detail show the preceding period, change in sets, distinct training days and last trained date. All time omits the comparison. Six weekly bars follow the selected counting method and indirect factor, independently of the overview period. Exercise and session lists include all roles. See [calculation rules](CALCULATIONS.md).

Upgrades refresh original built-in labels while retaining user-edited names and muscle overrides. Both the original and current labels of the 2.0.1 additions are recognized when checking for matching custom exercises.

The 210 built-ins include bilateral and unilateral H-rows, chest-supported T-bar rows, Kelso shrugs, machine wrist curls, timed holds and carries. A supported split squat uses hand support with both feet on the floor. A weighted reverse crunch assumes a pelvic curl with a load held between the legs.

For the 20 additions in 2.0.1, upgrade and restore skip a new built-in when a custom exercise has the same normalized name and logging category. Case, punctuation separators and spacing are ignored. Different names or formats can still appear separately. A built-in referenced by a restored workout or template is always supplied. Existing custom records keep their IDs and assignments, including explicit clears.

| Location | Expected behavior | Reference |
|---|---|---|
| Workout | Solo uses one profile. Duo shows separate sets, notes, timers and completion totals within each exercise. Shared templates stay reusable. | sheet.js, editor.js, core/duo.js |
| Workout recovery | Checking or unchecking a set saves immediately. Typing saves after 250 ms of inactivity. Reopen Workout to see the recovered time and completed sets per person, then tap Resume workout. A storage warning means recovery may be limited. Keep Setlog open if saving fails. Finish only closes after all eligible history records are stored. | store.js, db.js, core/recovery.js, sheet.js, screens/workout.js |
| Add exercises | Choose Both or a name above Add exercises. After adding, selection returns to Both. | editor.js, store.js |
| Participant menu | Remove or replace for that person. The original lane stays recoverable via the exercise title → Add back until finishing. Skipped lanes contribute nothing. The title menu also manages the whole card. | editor.js |
| Set entry | Tap to type, drag right to increase and left to decrease unfinished weight or reps. One step per 18 CSS pixels. Default 2.5 display units or one rep. Edit exercise to change weight step. Swipe outside inputs for row deletion. | workout-controls.js |
| Live comparison | During a workout, each person sees changes from their own Previous row as soon as valid values are entered. At equal displayed load, 10 → 12 shows +2 reps and 30 → 25 seconds shows -5 s. Equal values show Same. A different load shows the signed weight change (assistance for assisted exercises). Only matching normal or matching failure sets qualify. No comparison for warm-ups, drops, cardio, placeholders or unmatched rows. Differences describe logged values without adjusting for effort, body weight or rest. | editor.js, core/drafts.js |
| Copy last set | In an active workout, copy the bottommost checked set in this exercise and lane into the following empty row, or append an unchecked row at the end. An already filled next row disables copying. Only logged values transfer, leaving effort and set completion separate. | editor.js, core/drafts.js |
| Rest | Each running timer shows time remaining above total elapsed rest. After the alert, +0:15 means 15 seconds over the target. Tap for details, presets or Clear timer. Adjusting the target keeps elapsed time. A new timer resets elapsed time. Skip clears the timer. This measures time since timer start, including any time spent lifting before checking off another set. | sheet.js, store.js, core/duo.js |
| Last time | Latest five sessions for this person, including notes. Note icon indicates a note last time. Previous columns prefer matching template and compatible category. Expand extra sets and tap one to add an unchecked row. Templates stay unchanged. | workout-controls.js, core/sessions.js |
| Exercise arrow | Collapse or expand. Finishing every participating lane folds the card and moves it below unfinished exercises after 850 ms. Manual collapse keeps its place. Expand to review, then uncheck or add a set to return the card to its original position among unfinished exercises. Template and saved order stay unchanged. | workout-controls.js, editor.js, core/duo.js |
| Progress → Exercises | Select exercise, person or both, range and metric. Inspect a point and open its session. | screens/progress.js |
| Progress → Muscles | Choose person, period and counting method. Tap either figure or ranked list for totals, six weekly bars, contributors and sessions. Tap a history row for the workout. | screens/muscles.js |
| Exercises → Create or Edit | Choose logging category including Weight + Time. Select a role then tap a region or list item. Tap again to clear. Changes reclassify both profiles’ history. | pickers.js |
| History | Log a past session or edit existing sets, notes and dates. Linked Duo timing can be changed together. | screens/history.js |
| Profile and Measure | Profile-specific settings, records, measurements, JSON restore and CSV interchange. Discarding an active workout requires confirmation. | screens/profile.js, screens/measure.js, io.js, sheet.js |

See DUO-1.8.md for precise import and timestamp behavior.

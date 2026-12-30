# How totals work

## Workout recap and weekly baseline (2.0.34)

The recap groups repeated cards by exercise ID and logging format. Use the profile's latest earlier session with valid working sets in that format. Choose the best working set on each date using bestSet. Ignore warm-ups and show the logged values even if there is no comparable change.

- At equal load use the rep difference, e.g. 35 kg x 10 after 35 kg x 8 gives +2 reps. For changed positive lifting loads compare estimated 1RM with the selected formula when both estimates exist. Reps-only work compares reps. At equal reps, less assistance counts as higher. Changes in both assistance and reps receive no direction.
- Duration compares seconds. Weight + Time requires matching load. Cardio compares distance when both have it. Higher and Lower refer to logged metrics. Effort, body weight and rest are uncontrolled.
- Muscle distribution uses the same credits as template maps on saved sets. Each non-warm-up set gives 1 per primary and 0.5 per secondary, with no stabilizer credit. Credits across muscles can exceed total sets.

For each person, compare the last seven local dates including today with the mean of up to five preceding seven-day blocks. Only blocks beginning on or after the first logged day count. Include weeks with zero sets and withhold the comparison until one prior block qualifies. Example: 6, 8, 0, 10 and 6 sets average 6. Logging 8 gives +2 sets. The chart and overview use the selected role or weighting independently of the period filter. This average describes logged activity and supplies no training target.

## Exercise selection and counting (2.0.31)

Rankings are offline recommendations for hypertrophy, independent of set credit. For example a hack squat rates S for quadriceps and C for hamstrings. It still gives one direct quadriceps set and no hamstring sets. Missing grades, hiding, or opening a ranking never recalculate history. The existing 210 assignments by exercise ID are unchanged.

New defaults follow the intended technique. A full Weighted Push-Up Plus gives direct chest and serratus, secondary front delts and triceps, and stabilizing abs and cuff. A Scapular Push-Up with straight elbows gives direct serratus without chest or triceps mover credit. A supported wrist extension gives direct wrist extensors and stabilizing grip. The pad-supported Machine Shrug gives no grip credit. Hip hikes target the lifting side of the pelvis, with secondary stance hip abductors. Weighted Side Plank assumes a loaded hold. Copenhagen Adduction assumes dynamic reps. Count each working row once regardless of time or load. A blank role slot avoids inventing a secondary mover for an isolation exercise.

In core/targets.js the three positions are primary, secondary and stabilizer. An empty middle string skips indirect credit. For example, three straight-elbow Kelso shrug sets give three direct mid-back sets and three stabilizing grip sets with no indirect biceps sets. A full chest-supported row also credits elbow flexors. A timed neutral back-extension hold counts once for spinal erectors per working row.

The incline Y-raise credits lower traps directly and the Kelso shrug credits them indirectly. Incline Push-Up Plus assumes a full push-up with protraction at the top and directly credits chest and serratus anterior. Suitcase carries credit quadratus lumborum for resisting lateral bending. These are technique-dependent estimates. See [prone elevation research](https://pubmed.ncbi.nlm.nih.gov/37159974/) and the [push-up plus review](https://pubmed.ncbi.nlm.nih.gov/31584855/).

Machine incline presses count one direct set in each of Upper chest and Chest. Machine and Smith standing calf raises count both gastrocnemius and soleus directly. Grip is stabilizing for dumbbell Romanian deadlifts, hammer curls and shrugs. These are counting conventions. See [incline pressing](https://pubmed.ncbi.nlm.nih.gov/20512064/) and [standing calf raises](https://pubmed.ncbi.nlm.nih.gov/38156065/).

core/muscles.js receives one profile’s finished workouts. Include entries by session start in the selected local calendar period, from midnight on the first day through now. Weekly bars use six consecutive seven-day windows ending today, independently of the summary period.

Each saved non-warm-up row counts once per assigned muscle. Drop sets and timed rows count individually. Direct = primary. Indirect = secondary. Weighted = direct + factor × indirect. Factor defaults to 0.5 and is adjustable for the current view from zero to one in quarters. Stabilizer counts are available separately. Example: four bench sets plus two pushdowns yield two direct and four indirect triceps sets, or four weighted. Colors are relative to the highest count in the selected view. Adding muscle totals double-counts multi-muscle exercises.

In `core/muscles.js`, the color index is `ceil(5 * count / max(1, highestCount))` for the selected person, period and method. Zero is the rest color. With a maximum of 8, a count of 8 gets shade 5. If the maximum becomes 16, the same 8 gets shade 3. The legend scales with the data. There is no fixed eight-set cap or per-muscle goal.

The table in core/targets.js is a curated starting estimate for common variations. The factor is a display convention. Neither measures fatigue, recovery or growth. Adjust for technique in Exercises. Stretching, Yoga and Warm Up have no specified target. Unassigned movements are listed when logged in range. Custom exercises require your selection.

core/progress.js groups exercise values by workout, preserving same-day sessions. Average uses eligible rows, volume sums setVolume, maxima take the highest eligible value. core/calc.js defines volume and estimated 1RM. Weight + Time has no estimated 1RM or rep volume. Active progress counts checked rows divided by all planned rows for that participant, including warm-ups.

**History preview.** In `core/progress.js`, historyTrend reads allSessions for the workout owner and exercise, including repeated cards. Use the selected workout and strictly earlier starts in the same logging category. Use isWorking as in Progress. Only explicit warm-ups are excluded. Pick the highest recorded kg, breaking ties by reps. When no load is available, take the most reps. History list cards keep their existing bestSet score.

Compare the two most recent eligible sessions. For 60 kg x 10 then 65 kg x 8, plot kg. For 65 kg x 8 then 65 kg x 9, plot reps from sessions whose best set was at 65 kg. Plot the last eight matches, oldest first. Two missing loads use reps only. A missing and a known load show both results without a line. Explicit zero remains a recorded load. Assistance is labeled separately. Weight + Time can show changed loads. Equal timed loads, time-only formats, no working sets and a single result explain the limitation.

**Planned engagement.** Each card uses the same mapping, working rows, default weights (1, 0.5, 0) and relative scale as weighted muscle totals. Three planned bench sets plus two pushdowns give four weighted triceps sets. Template row totals still include warm-ups. Changing the period or factor in Progress only affects that view.

For [Exercise time](EXERCISE_TIME.md), core/exercise-time.js computes `(max(completedAt) - min(completedAt)) / 1000` per card and person. Every eligible row needs a valid in-session timestamp. Count normal, drop and failure sets by default. Progress can include warm-ups. Sum separate complete cards for one movement per workout, skipping overlaps between those cards. The previous matching point and median use the same profile, range, set count, card count and interleaving status. The median includes the selected point and later matches in range. Display differences use rounded endpoint durations.

Muscle comparisons use the immediately preceding equal number of local calendar days. For example, 10 sets over the last 7 days and 8 in the preceding 7 show +2. Two sessions on one day count as one training day. Last trained uses all history through now. Only positive contributions under the selected method count toward days and recency, including secondary sets in Weighted only when the factor is positive. Weekly bars apply that same method to six consecutive seven-day blocks.

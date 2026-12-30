import { bestSet, est1RM, hasLoadRecords, isWorking, setIsValid } from './calc.js';
import { groups, plannedEngagement } from './muscles.js';

function difference(now, prev, category, formula) {
  if (!prev) return null;
  const change = (metric, delta) => ({ metric, delta });
  if (category === 'cardio') {
    return now.d && prev.d ? change('distance', now.d - prev.d) : null;
  }
  if (category === 'duration' || (category === 'weight_time' && now.w === prev.w)) {
    return change('time', now.t - prev.t);
  }
  if (category === 'reps' || (now.w === prev.w && now.r && prev.r)) return change('reps', now.r - prev.r);
  if (category === 'assisted_bw' && now.r === prev.r) return change('assistance', prev.w - now.w);
  if (hasLoadRecords(category)) {
    const a = est1RM(now.w, now.r, formula), b = est1RM(prev.w, prev.r, formula);
    if (a && b) return change('e1rm', a - b);
  }
  return null;
}

// sessions is allSessions(undefined, profileId), ordered newest first.
// Compare the same format and merge repeated cards on both dates.
export function workoutRecap(workout, sessions, exercises, formula) {
  const rows = new Map();
  for (const entry of workout.exercises) {
    const id = entry.exerciseId, category = entry.category || exercises.get(id)?.category;
    const key = JSON.stringify([id, category]);
    if (!rows.has(key)) rows.set(key, { id, category, sets: [] });
    rows.get(key).sets.push(...entry.sets);
  }
  let up = 0, down = 0, same = 0;
  for (const row of rows.values()) {
    const { id, category, sets } = row;
    const valid = set => isWorking(set) && setIsValid(set, category);
    row.best = bestSet(sets.filter(valid), category, formula);
    if (!row.best) continue;
    const prior = [];
    let previousId;
    for (const { workoutId, startedAt, entry } of sessions.get(id) || []) {
      if (workoutId === workout.id || startedAt >= workout.startedAt) continue;
      if (prior.length && previousId !== workoutId) break;
      if ((entry.category || exercises.get(id)?.category) !== category) continue;
      previousId = workoutId;
      prior.push(...entry.sets.filter(valid));
    }
    row.previous = bestSet(prior, category, formula);
    row.change = difference(row.best, row.previous, category, formula);
    if (!row.change) continue;
    if (row.change.delta > 0) up++;
    else if (row.change.delta < 0) down++;
    else same++;
  }
  const muscles = Object.entries(plannedEngagement(workout.exercises, exercises))
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])
    .map(([key, n]) => ({ name: groups[key], n }));
  return { up, down, same, muscles, rows: [...rows.values()] };
}

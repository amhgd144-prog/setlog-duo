// Looking things up in the training history: the previous sets of an
// exercise, and the body weight on a given day.

/**
 * Sets from the most recent session in `sessions` (newest first, as built by
 * sessionsByExercise / buildStats) that started before `before` and isn't
 * `excludeWorkoutId`. With a `templateId`, a session from that template wins.
 */
export function previousSetsFrom(sessions, { before = Infinity, excludeWorkoutId = null, templateId = null, limitToLatest = false } = {}) {
  if (!sessions) return null;
  const ok = (s) => s.workoutId !== excludeWorkoutId && s.startedAt < before;
  const latest = sessions.find(ok);
  if (!latest) return null;
  if (!templateId || latest.templateId === templateId) return latest.entry.sets;
  const match = sessions.find(s => ok(s) && s.templateId === templateId);
  if (!match) return latest.entry.sets;
  if (!limitToLatest) return match.entry.sets;

  // An older preferred template can supply values only for positions still present.
  let warm = latest.entry.sets.filter(s => s.type === 'warmup').length;
  let work = latest.entry.sets.length - warm;
  return match.entry.sets.filter(s => s.type === 'warmup' ? warm-- > 0 : work-- > 0);
}

/** Body weight (kg) on or before `at` from measurements (newest first); the earliest one if `at` is before all of them. */
export function bodyweightFrom(measurements, at = Date.now()) {
  let earliest = null;
  for (const m of measurements) {
    if (m.type !== 'bodyweight') continue;
    if (m.at <= at) return m.value;
    earliest = m.value;
  }
  return earliest;
}

// Position is the recorded order, including warm-ups. Never fill from a partner or template.
export function comparisonRows(sessions) {
  const length = Math.max(0, ...sessions.map(s => s.entry.sets.length));
  return Array.from({ length }, (_, i) => sessions.map(s => s.entry.sets[i] ?? null));
}

import { isWorking, setIsValid } from './calc.js';

// Only actual checkmarks have a time. A batch acceptance at Finish has none.
export function markCompletion(set, done, now = Date.now()) {
  set.done = done;
  if (done) set.completedAt = now;
  else delete set.completedAt;
}

// Recover times by stable set ID on history edits. Never copy them to new sets,
// repeated workouts, templates or "last set" suggestions.
export function editedTimes(original, exercises, startedAt) {
  if (!original) return exercises;
  const shift = startedAt - original.startedAt;
  const previous = new Map(original.exercises.map(e => [e.id, e]));
  return exercises.map(e => {
    const old = previous.get(e.id);
    if (!e.id || !old || old.exerciseId !== e.exerciseId) return e;
    const times = new Map(old.sets.map(s => [s.id, s.completedAt]));
    return { ...e, sets: e.sets.map(s => {
      const t = times.get(s.id);
      return s.id && Number.isSafeInteger(t) ? { ...s, completedAt: t + shift } : s;
    }) };
  });
}

// Work with ONE finished profile record. Map keys are the original entry objects,
// so repeated movements stay distinct even when imported entry IDs are missing.
export function exerciseTimes(workout, warmups = false) {
  const { startedAt, endedAt, exercises } = workout;
  const result = new Map();
  if (!Number.isFinite(startedAt) || !Number.isFinite(endedAt)) return result;
  const valid = t => Number.isSafeInteger(t) && t >= startedAt && t <= endedAt;
  const events = [];
  for (const entry of exercises) {
    const sets = entry.sets.filter(s => s.done !== false && (warmups || isWorking(s)));
    const times = sets.map(s => s.completedAt);
    for (const time of times) if (valid(time)) events.push({ entry, time });
    // A single checkmark cannot define an interval. A missing boundary must
    // never turn a partially timed exercise into a shorter observation.
    if (sets.length < 2 || !times.every(valid)) continue;
    const start = Math.min(...times), end = Math.max(...times);
    if (end <= start) continue;
    result.set(entry, {
      seconds: (end - start) / 1000, start, end, count: sets.length, overlap: false,
    });
  }
  if (!result.size || exercises.length === 1) return result;
  // Mark alternating sets. Overlapping intervals must not be summed across exercises.
  events.sort((a,b) => a.time-b.time);
  // At each check, look back to the most recent check on a different card.
  // Evaluate equal timestamps together so boundary ties never imply overlap.
  let latest, other;
  for (let i = 0; i < events.length;) {
    const time = events[i].time;
    let j = i;
    while (j < events.length && events[j].time === time) {
      const entry = events[j++].entry;
      const prior = latest?.entry === entry ? other : latest;
      const block = result.get(entry);
      if (block && prior && prior.time > block.start) block.overlap = true;
    }
    for (; i < j; i++) {
      if (latest?.entry !== events[i].entry) other = latest;
      latest = events[i];
    }
  }
  return result;
}

// Only pass workouts for visible, selected profiles. Count a movement once per
// session even when it occurs in two blocks. Preserve access to legacy history.
export function performedExercises(workouts, definitions) {
  const found = new Map();
  for (const w of workouts) {
    if (w.sample) continue;
    const seen = new Set();
    for (const e of w.exercises) {
      const ex = definitions.get(e.exerciseId);
      if (!ex || seen.has(ex.id) || !e.sets.some(s =>
        s.done !== false && setIsValid(s, e.category || ex.category))) continue;
      seen.add(ex.id);
      const row = found.get(ex.id) || { ...ex, sessions: 0, latest: -Infinity };
      row.sessions++;
      row.latest = Math.max(row.latest, w.startedAt);
      found.set(ex.id, row);
    }
  }
  return [...found.values()].sort((a,b) => b.latest-a.latest || a.name.localeCompare(b.name));
}

export function timePoints(workouts, ex, { warmups = false, since = 0 } = {}) {
  const points = [];
  for (const w of workouts) {
    if (w.sample || w.startedAt < since || !w.exercises.some(e => e.exerciseId === ex.id)) continue;
    let seconds = 0, count = 0;
    const blocks = [];
    for (const [e, block] of exerciseTimes(w, warmups)) {
      if (e.exerciseId !== ex.id) continue;
      seconds += block.seconds;
      count += block.count;
      blocks.push(block);
    }
    const expected = w.exercises.filter(e => e.exerciseId === ex.id &&
      e.sets.some(s => s.done !== false && (warmups || isWorking(s)))).length;
    if (blocks.length && blocks.length === expected) {
      blocks.sort((a,b) => a.start-b.start);
      // Do not count the same seconds twice if duplicate cards alternate.
      if (blocks.some((b,i) => i && b.start < blocks[i-1].end)) continue;
      points.push({ x: w.startedAt, id: w.id, name: w.name, y: seconds, count, blocks,
        overlap: blocks.some(b => b.overlap) });
    }
  }
  return points.sort((a,b) => a.x-b.x);
}

// Compare equivalent set counts and separate alternating sets from straight sets.
export function timeSummary(points, target = points.at(-1)) {
  if (!target) return null;
  const comparable = points.filter(p => p.count === target.count &&
    p.overlap === target.overlap && p.blocks.length === target.blocks.length);
  const prev = comparable[comparable.indexOf(target)-1];
  const change = prev ? Math.round(target.y) - Math.round(prev.y) : null;
  const sorted = comparable.map(p => p.y).sort((a,b) => a-b);
  const half = Math.floor(sorted.length/2);
  return { prev, change, median: (sorted[half] + sorted[Math.floor((sorted.length-1)/2)])/2, n: sorted.length };
}

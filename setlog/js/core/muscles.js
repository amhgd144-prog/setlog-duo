import { startOfDay, addDays } from './units.js';
import { targets } from './targets.js';
export const groups = {
  upper: 'Upper chest',
  chest: 'Chest',
  serratus: 'Serratus anterior',
  front: 'Front delts',
  side: 'Side delts',
  rear: 'Rear delts',
  traps: 'Upper traps',
  lowerTraps: 'Lower traps',
  mid: 'Mid back',
  lats: 'Lats',
  spine: 'Spinal erectors',
  ql: 'Quadratus lumborum',
  cuff: 'Rotator cuff',
  biceps: 'Biceps',
  brach: 'Brachialis / brachioradialis',
  triceps: 'Triceps',
  flex: 'Wrist flexors',
  ext: 'Wrist extensors',
  grip: 'Grip / finger flexors',
  abs: 'Abs',
  oblique: 'Obliques',
  hip: 'Hip flexors',
  glutes: 'Gluteus maximus',
  outer: 'Hip abductors',
  inner: 'Adductors',
  quads: 'Quadriceps',
  hams: 'Hamstrings',
  calf: 'Gastrocnemius',
  soleus: 'Soleus',
  shin: 'Tibialis anterior',
};
// Use the catalog order and collapse mirrored or multi-part regions.
export function visibleMuscles(parts) {
  const drawn = new Set(parts.map(([key]) => key));
  return Object.keys(groups).filter(key => drawn.has(key));
}

// Picker placement only. Training roles and activity totals are independent.
const regions = {
  Torso: ['upper', 'chest', 'serratus', 'lats', 'abs', 'oblique', 'mid', 'lowerTraps', 'spine', 'ql'],
  Shoulders: ['front', 'side', 'rear', 'traps', 'cuff'],
  Arms: ['biceps', 'triceps', 'brach', 'flex', 'ext', 'grip'],
  Legs: ['hip', 'glutes', 'outer', 'inner', 'quads', 'hams', 'calf', 'shin', 'soleus'],
};
export function muscleRegions(parts) {
  const visible = new Set(visibleMuscles(parts));
  return Object.entries(regions).map(([label, keys]) => ({
    label, keys: keys.filter(key => visible.has(key)),
  })).filter(region => region.keys.length);
}

export const roles = ['Primary', 'Secondary', 'Stabilizer'];
export function mapping(ex) {
  if (ex?.muscles) return { ...ex.muscles };
  const m = {};
  if (Object.hasOwn(targets, ex?.id))
    targets[ex.id].forEach((list, i) => {
      if (list) for (const k of list.split(',')) m[k] = i;
    });
  return m;
}
export function directExercises(exercises, key) {
  return [...exercises.values()].filter(ex => !ex.hidden && mapping(ex)[key] === 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function* mappedSets(entries, exercises) {
  for (const e of entries) {
    const sets = e.sets.filter(s => s.type !== 'warmup');
    if (!sets.length) continue;
    const ex = exercises.get(e.exerciseId);
    yield { e, sets, ex, assignments: Object.entries(mapping(ex)) };
  }
}

const roleWeights = (factor = 0.5) => [1, factor, 0];

export function plannedEngagement(entries, exercises) {
  const weights = roleWeights();
  const values = Object.fromEntries(Object.keys(groups).map(k => [k, 0]));
  for (const { sets, assignments } of mappedSets(entries, exercises)) {
    for (const [k, r] of assignments) {
      if (Object.hasOwn(groups, k) && roles[r]) values[k] += sets.length * weights[r];
    }
  }
  return values;
}

export const weeklyTargets = Array.from({ length: 50 }, (_, i) => i + 1);

export function periodTarget(weekly, days) {
  // Round up to a reachable quarter set for weighted counts.
  return days && weeklyTargets.includes(weekly) ? Math.ceil(weekly * days * 4 / 7) / 4 : 0;
}

export function heatLevel(value, max, target = 0) {
  if (target) return value >= target ? 5 : Math.ceil(value * 4 / target);
  return Math.ceil(value * 5 / Math.max(1, max));
}

export function totals(workouts, exercises, since, until = Infinity, factor = 0.5) {
  const result = Object.fromEntries(
    Object.keys(groups).map((k) => [k, { counts: [0, 0, 0], weighted: 0, rows: [] }]),
  );
  const missing = new Set();
  const weights = roleWeights(factor);
  for (const w of workouts) {
    if (w.startedAt < since || w.startedAt >= until) continue;
    for (const { e, ex, sets, assignments } of mappedSets(w.exercises, exercises)) {
      if (!assignments.length) missing.add(e.exerciseId);
      for (const [k, r] of assignments) {
        if (!result[k] || !roles[r]) continue;
        const a = result[k];
        a.counts[r] += sets.length;
        a.weighted += sets.length * weights[r];
        a.rows.push({ w, ex, e, sets, r });
      }
    }
  }
  return { result, missing };
}

// Input is one person's finished workouts. Preserve the full role breakdown
// for session history while applying the selected metric to every trend.
export function muscleTrends(workouts, exercises, { days, metric = 'weighted', factor = 0.5, now = Date.now() }) {
  const today = startOfDay(now);
  const since = days ? addDays(today, 1 - days) : 0;
  const prior = days ? addDays(since, -days) : 0;
  const current = totals(workouts, exercises, since, now + 1, factor);
  const history = days ? totals(workouts, exercises, 0, since, factor).result : null;
  // Don't treat time before this profile started logging as zero activity.
  const firstDay = startOfDay(workouts.reduce((first, w) => Math.min(first, w.startedAt), now));
  const starts = Array.from({ length: 6 }, (_, i) => addDays(today, i * 7 - 41));
  const weights = metric === 'weighted' ? roleWeights(factor) : roles.map((_, i) => Number(i === +metric));
  for (const [key, group] of Object.entries(current.result)) {
    const dates = new Set();
    const weeks = starts.map(start => ({ start, n: 0 }));
    let last = null, previous = days ? 0 : null;
    function count({ w, r, sets }) {
      const n = weights[r] * sets.length;
      if (!n) return;
      const time = w.startedAt;
      if (last === null || time > last) last = time;
      if (time >= since) dates.add(startOfDay(time));
      else if (time >= prior) previous += n;
      for (let i = weeks.length - 1; i >= 0; i--) {
        if (time >= weeks[i].start) {
          weeks[i].n += n;
          break;
        }
      }
    }
    group.rows.forEach(count);
    history?.[key].rows.forEach(count);
    const value = metric === 'weighted' ? group.weighted : group.counts[+metric];
    const priorWeeks = weeks.slice(0, -1).filter(week => week.start >= firstDay);
    const average = priorWeeks.length ? priorWeeks.reduce((sum, week) => sum + week.n, 0) / priorWeeks.length : null;
    const recent = weeks.at(-1).n;
    const baseline = { recent, average, count: priorWeeks.length, delta: average == null ? null : recent - average };
    Object.assign(group, { value, previous, trainingDays: dates.size, last, weeks, baseline });
  }
  return current;
}

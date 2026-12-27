// Shared by the exercise library and the workout picker.
const ALIASES = {
  db: 'dumbbell', bb: 'barbell', ohp: 'overhead press', rdl: 'romanian deadlift', bp: 'bench press',
  dl: 'deadlift', kb: 'kettlebell', ez: 'ez bar', smith: 'smith', tri: 'triceps', tris: 'triceps', bi: 'bicep',
  bis: 'bicep', lat: 'lat', pulldown: 'pulldown', pullup: 'pull up', pushup: 'push up', chinup: 'chin up',
  situp: 'sit up', hamstring: 'leg curl', quad: 'leg extension', delt: 'raise', abs: 'crunch',
};
// letters beyond a–z count too: "ü" finds "u" and "ü", "é" finds "e"
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const norm = (s) => fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const compactStr = (s) => fold(s).replace(/[^\p{L}\p{N}]/gu, '');

export function matchExercise(ex, query) {
  const q = norm(query);
  if (!q) return true;
  const name = norm(ex.name);
  const nameC = compactStr(ex.name);
  return q.split(' ').every((tok) => {
    const al = Object.hasOwn(ALIASES, tok) && ALIASES[tok];
    // “bb” occurs inside dumbbell, “kb” inside kickback and “db” inside sandbag.
    if (tok === 'bb' || tok === 'db' || tok === 'kb') {
      return name.includes(al) || name.split(' ').includes(tok);
    }
    if (name.includes(tok) || nameC.includes(tok)) return true;
    if (al) return al.split(' ').every((a) => name.includes(a));
    return false;
  });
}

export function filterExercises(exercises, query, part, showHidden = false) {
  return exercises.filter(ex => (showHidden || !ex.hidden)
    && (part === 'all' || ex.bodyPart === part) && matchExercise(ex, query));
}

// Use the profile's own workouts in newest-first order. Hidden or removed
// exercises don't use up one of the recent shortcuts.
export function recentExercises(workouts, catalog, limit = 6) {
  if (limit <= 0) return [];
  const seen = new Set();
  const recent = [];
  for (const workout of workouts) {
    for (const { exerciseId } of workout.exercises) {
      const ex = catalog.get(exerciseId);
      if (!ex || ex.hidden || seen.has(exerciseId)) continue;
      seen.add(exerciseId);
      recent.push(ex);
      if (recent.length === limit) return recent;
    }
  }
  return recent;
}

// The same ID can appear in Recent and in the alphabetical list.
export function toggleSelection(ids, id) {
  return ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id];
}

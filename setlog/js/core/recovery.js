import { normalizeActiveDraft } from './duo.js';

// Check raw data before migrations can turn a broken lane into an empty one.
const record = x => x && typeof x === 'object' && !Array.isArray(x);
const id = x => typeof x === 'string' && x.trim().length > 0;
const text = x => x == null || typeof x === 'string';
const profile = x => x === 'p1' || x === 'p2';
const timer = x => x == null || (record(x) && Number.isFinite(x.end)
  && Number.isFinite(x.total) && (x.start == null || Number.isFinite(x.start)));
const lane = x => record(x) && text(x.notes) && Array.isArray(x.sets)
  && (x.skipped == null || typeof x.skipped === 'boolean')
  && x.sets.every(s => record(s) && id(s.id) && (s.done == null || typeof s.done === 'boolean')
    && ['w', 'r', 'd', 't', 'rpe'].every(k => text(s[k]) || Number.isFinite(s[k])));

export function validDraft(a) {
  if (!record(a) || !id(a.id) || !Number.isFinite(a.startedAt) || !text(a.name) || !text(a.notes)
      || (a.updatedAt != null && !Number.isFinite(a.updatedAt)) || !Array.isArray(a.exercises)) return false;
  const duo = a.mode === 'duo';
  if (duo) {
    if (!Array.isArray(a.profileIds) || a.profileIds.length !== 2 || !a.profileIds.every(profile)
        || a.profileIds[0] === a.profileIds[1] || !timer(a.rests?.p1) || !timer(a.rests?.p2)) return false;
  } else if ((a.mode != null && a.mode !== 'solo') || (a.profileId != null && !profile(a.profileId))
      || !timer(a.rest)) return false;
  return a.exercises.every(e => record(e) && id(e.exerciseId)
    && (duo ? lane(e.byProfile?.p1) && lane(e.byProfile?.p2) : lane(e)));
}

export function recoverDraft(kv, mirror, workouts) {
  const usable = a => validDraft(a) && a.id !== kv.closedActive
    && !workouts.some(w => w.id === a.id || w.duoGroupId === a.id);
  const current = [kv.active, mirror].filter(usable);
  current.sort((a, b) => (b.updatedAt ?? b.startedAt) - (a.updatedAt ?? a.startedAt));
  if (current.length) return current[0];
  if (usable(kv.activePrevious)) return kv.activePrevious;

  // Older Duo drafts sometimes omit the profile list or one lane. Only
  // fill absent lanes after trying intact copies, never erase malformed sets.
  for (const a of [kv.active, mirror]) {
    if (a?.mode !== 'duo' || a.profileIds != null || !Array.isArray(a.exercises)) continue;
    if (!a.exercises.every(e => record(e?.byProfile)
        && (lane(e.byProfile.p1) || lane(e.byProfile.p2))
        && [e.byProfile.p1, e.byProfile.p2].every(l => l == null || lane(l)))) continue;
    const repaired = normalizeActiveDraft(a);
    if (usable(repaired)) return repaired;
  }
  return null;
}

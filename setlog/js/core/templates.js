// Templates: comparing a finished workout with the template it came from,
// writing it back, and cleaning template data. Plain data in, plain data out.
import { remapSupersets } from './drafts.js';

// Only saved IDs establish a link. Keep archived and orphaned links filterable.
export function historyTemplates(workouts, templates) {
  const counts = new Map();
  for (const w of workouts) {
    if (w.templateId) counts.set(w.templateId, (counts.get(w.templateId) || 0) + 1);
  }
  const byId = new Map(templates.map(t => [t.id, t]));
  let missing = 0;
  const labels = new Map();
  return [...counts].map(([id, count]) => {
    const t = byId.get(id);
    const name = t ? [t.folder, t.name].filter(Boolean).join(' / ') : 'Unavailable template ' + ++missing;
    const n = (labels.get(name) || 0) + 1;
    labels.set(name, n);
    return { id, count, label: name + (n > 1 ? ' #' + n : '') };
  });
}

const VALUE_KEYS = ['w', 'r', 'd', 't'];
const setType = (s) => s.type || 'normal';
const setBucket = (s) => (setType(s) === 'warmup' ? 'warmup' : 'work');

// Copies get fresh IDs. Compare the ordered plan, including superset membership,
// independently of IDs, timestamps and workout history.
function planKey(t) {
  const groups = new Map();
  return JSON.stringify([t.name, t.notes || '', t.exercises.map(e => {
    if (e.supersetId && !groups.has(e.supersetId)) groups.set(e.supersetId, groups.size);
    return [e.exerciseId, e.notes || '', e.restSec, e.focus || '', groups.get(e.supersetId),
      e.sets.map(s => [setType(s), s.w, s.r, s.d, s.t, s.rpe])];
  })]);
}

export function matchingFiledPlans(plans, templates) {
  const filed = new Set(templates.filter(t => t.folder && !t.archived && !t.example).map(planKey));
  return plans.filter(t => filed.has(planKey(t)));
}

export function unusedUnfiledCopies(templates, workouts, active) {
  const used = new Set(workouts.map(w => w.templateId));
  if (active) used.add(active.templateId);
  const candidates = templates.filter(t => !t.folder && !t.archived && !t.example && !t.lastUsedAt && !used.has(t.id));
  return matchingFiledPlans(candidates, templates);
}

/** "exerciseId#n" per entry, so the n-th Bench Press pairs with the n-th Bench Press. */
function entryKeys(entries) {
  const n = new Map();
  return entries.map((e) => {
    const i = n.get(e.exerciseId) || 0;
    n.set(e.exerciseId, i + 1);
    return `${e.exerciseId}#${i}`;
  });
}
/** For each template entry, the index of the matching workout entry (or -1). */
function pairEntries(tplEntries, woEntries) {
  const tk = entryKeys(tplEntries), wk = entryKeys(woEntries);
  const at = new Map(wk.map((k, i) => [k, i]));
  return { pairs: tk.map((k) => (at.has(k) ? at.get(k) : -1)), tk, wk };
}
/**
 * For each template set, the index of the workout set it lines up with (or -1).
 * Warm-ups pair with warm-ups and working sets with working sets, each in order,
 * so skipping a warm-up doesn't shift the working weights onto it.
 */
function pairSets(tplSets, woSets) {
  const pos = { warmup: [], work: [] };
  woSets.forEach((s, i) => pos[setBucket(s)].push(i));
  const used = { warmup: 0, work: 0 };
  return tplSets.map((s) => {
    const b = setBucket(s);
    const j = pos[b][used[b]++];
    return j === undefined ? -1 : j;
  });
}
function sameValues(a, b) {
  for (const k of VALUE_KEYS) {
    const x = a[k] ?? null, y = b[k] ?? null;
    if ((x === null) !== (y === null)) return false;
    if (x !== null && Math.abs(x - y) > 1e-6) return false;
  }
  return true;
}
function templateSet(type, from) {
  const o = { type };
  for (const k of [...VALUE_KEYS, 'rpe']) if (from[k] !== null && from[k] !== undefined) o[k] = from[k];
  return o;
}
/** Superset grouping as "key → first key of its group", over the given keys only. */
function supersetLeaders(entries, keys, only) {
  const leader = new Map(), first = new Map();
  entries.forEach((e, i) => {
    const k = keys[i];
    if (!only.has(k)) return;
    if (!e.supersetId) { leader.set(k, k); return; }
    if (!first.has(e.supersetId)) first.set(e.supersetId, k);
    leader.set(k, first.get(e.supersetId));
  });
  return leader;
}

/**
 * What finishing `workout` would change in `template`.
 * `structure` is true when exercises, their order, set counts, set types or
 * supersets differ; `valueSets` counts template sets whose numbers would change
 * with "Update values only".
 */
export function templateChanges(template, workout) {
  const T = template.exercises, W = workout.exercises;
  const { pairs, tk, wk } = pairEntries(T, W);
  const c = {
    addedExercises: 0, removedExercises: 0, reordered: false, addedSets: 0, removedSets: 0,
    typesChanged: false, supersetsChanged: false, valueSets: 0, structure: false,
  };
  const order = [];
  const matched = new Set();
  pairs.forEach((wi, ti) => {
    if (wi < 0) { c.removedExercises++; return; }
    order.push(wi);
    matched.add(tk[ti]);
    const ts = T[ti].sets, ws = W[wi].sets;
    const sp = pairSets(ts, ws);
    let paired = 0;
    sp.forEach((j, i) => {
      if (j < 0) { c.removedSets++; return; }
      paired++;
      if (setType(ts[i]) !== setType(ws[j])) c.typesChanged = true;
      if (!sameValues(ts[i], ws[j])) c.valueSets++;
    });
    c.addedSets += ws.length - paired;
    // same set types, but in another order (a warm-up moved after a working set)
    if (ts.length === ws.length && ts.some((s, i) => setType(s) !== setType(ws[i]))) c.typesChanged = true;
  });
  c.addedExercises = W.length - order.length;
  c.reordered = order.some((w, i) => i > 0 && w < order[i - 1]);
  const lt = supersetLeaders(T, tk, matched), lw = supersetLeaders(W, wk, matched);
  c.supersetsChanged = [...matched].some((k) => lt.get(k) !== lw.get(k));
  c.structure = !!(c.addedExercises || c.removedExercises || c.reordered || c.addedSets || c.removedSets
    || c.typesChanged || c.supersetsChanged);
  return c;
}
/** Did a finished workout change the structure of its template? */
export const templateDiffers = (template, workout) => templateChanges(template, workout).structure;

/**
 * The template's exercises after saving a finished workout into it. `valuesOnly`
 * keeps the template's exercises and sets and copies the performed numbers into
 * the matching sets; otherwise the workout's structure and numbers replace them.
 */
export function applyWorkoutToTemplate(templateExercises, workout, { valuesOnly = false } = {}) {
  const { pairs } = pairEntries(templateExercises, workout.exercises);
  if (valuesOnly) {
    return templateExercises.map((e, ti) => {
      const wi = pairs[ti];
      if (wi < 0) return e;
      const ws = workout.exercises[wi].sets;
      const sp = pairSets(e.sets, ws);
      return { ...e, sets: e.sets.map((s, i) => (sp[i] < 0 ? s : templateSet(setType(s), ws[sp[i]]))) };
    });
  }
  const tplOf = new Map();
  pairs.forEach((wi, ti) => { if (wi >= 0) tplOf.set(wi, templateExercises[ti]); });
  return workout.exercises.map((e, wi) => {
    const out = { exerciseId: e.exerciseId, sets: e.sets.map((s) => templateSet(setType(s), s)) };
    const notes = tplOf.get(wi)?.notes; // keep the template's own exercise notes
    if (notes) out.notes = notes;
    if (e.supersetId) out.supersetId = e.supersetId;
    if (e.restSec !== null && e.restSec !== undefined) out.restSec = e.restSec;
    if (e.focus) out.focus = e.focus;
    return out;
  });
}

/**
 * A template's exercises as stored: only known exercises, only the fields a
 * template keeps, fresh superset ids. `hasExercise(id)` says which exist.
 */
export function cleanTemplateExercises(exercises, hasExercise = () => true) {
  return remapSupersets(JSON.parse(JSON.stringify(exercises)).map((e) => ({
    exerciseId: e.exerciseId,
    notes: e.notes,
    supersetId: e.supersetId,
    restSec: e.restSec,
    focus: e.focus,
    sets: e.sets.map((s) => {
      const o = { type: s.type || 'normal' };
      for (const k of ['w', 'r', 'd', 't', 'rpe']) if (s[k] !== null && s[k] !== undefined) o[k] = s[k];
      return o;
    }),
  }))).filter((e) => hasExercise(e.exerciseId));
}

// Only count entries the preview can open. Repeated exercises count separately.
export function templateOverview(entries, catalog) {
  const available = entries.filter(e => catalog.has(e.exerciseId));
  const names = available.slice(0, 3).map(e => catalog.get(e.exerciseId).name.replace(/\s+\((?:barbell|dumbbell|machine|cable|smith machine|kettlebell)\)$/i, ''));
  return {
    names, more: available.length - names.length,
    sets: available.reduce((n, e) => n + e.sets.length, 0),
  };
}

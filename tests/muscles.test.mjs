import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_EXERCISES, missingSeeds } from '../setlog/js/core/seed.js';
import { targets } from '../setlog/js/core/targets.js';
import { groups, mapping, totals, muscleTrends, heatLevel, periodTarget } from '../setlog/js/core/muscles.js';
import { makeBackup, parseBackup } from '../setlog/js/core/backup.js';
import { figures } from '../setlog/js/anatomy-paths.js';

test('map target reserves the darkest shade for the goal and scales by period', () => {
  assert.deepEqual([0, 0.25, 2, 2.25, 6, 7.75, 8, 40].map(n => heatLevel(n, 40, 8)), [0, 1, 1, 2, 3, 4, 5, 5]);
  assert.equal(heatLevel(8, 16, 16), 2);
  assert.equal(heatLevel(8, 16, 0), 3);
  assert.deepEqual([7, 14, 30, 90, 0].map(days => periodTarget(8, days)), [8, 16, 34.5, 103, 0]);
  for (const invalid of [undefined, null, 0, -1, '8', 4.5, 51]) assert.equal(periodTarget(invalid, 7), 0);
});

test('front and back SVG regions cover the catalog and keep distinct assignment targets', () => {
  const regionKeys = ({ parts }) => new Set(parts.map(([key]) => key).filter(Boolean));
  const front = regionKeys(figures.Front);
  const back = regionKeys(figures.Back);
  assert.deepEqual(new Set([...front, ...back]), new Set(Object.keys(groups)));
  assert.equal(new Set([...front, ...back]).size, 30);
  for (const key of ['upper', 'chest', 'serratus', 'flex', 'shin']) assert.ok(front.has(key), key);
  for (const key of ['traps', 'mid', 'lowerTraps', 'cuff', 'ql', 'ext']) assert.ok(back.has(key), key);
  for (const key of ['outer', 'grip', 'side', 'oblique']) assert.ok(front.has(key) && back.has(key), key);
  assert.ok(!front.has('ext') && !back.has('flex'));
  for (const { parts } of Object.values(figures)) {
    for (const [, d] of parts) assert.match(d, /^M.+Z$/);
  }
});

test('every seed has a reviewed entry and every muscle has exactly one role per exercise', () => {
  assert.deepEqual(Object.keys(targets).sort(), SEED_EXERCISES.map((x) => x.id).sort());
  assert.deepEqual(
    Object.keys(targets)
      .filter((k) => !targets[k].length)
      .sort(),
    ['x-stretching', 'x-warm-up', 'x-yoga'],
  );
  for (const [id, lists] of Object.entries(targets)) {
    if (lists.length) assert.ok(lists[0], id);
    const keys = lists.flatMap((s) => s === '' ? [] : s.split(','));
    assert.equal(keys.length, new Set(keys).size, id);
    assert.ok(
      keys.every((k) => Object.hasOwn(groups, k)),
      id,
    );
    assert.ok(lists.length <= 3);
  }
});

const ex = { id: 'x-bench-press-barbell', category: 'barbell', name: 'Bench' };
const db = new Map([[ex.id, ex]]);
const session = {
  startedAt: 100,
  exercises: [{ exerciseId: ex.id, sets: [{ type: 'warmup' }, { type: 'normal' }, { type: 'drop' }] }],
};
test('period boundaries, working sets, fractional secondary sets and stabilizer exclusions', () => {
  const { result: r } = totals([session, { ...session, startedAt: 200 }], db, 100, 200);
  assert.equal(r.chest.weighted, 2);
  assert.deepEqual(r.triceps.counts, [0, 2, 0]);
  assert.equal(r.triceps.weighted, 1);
  assert.equal(r.cuff.weighted, 0);
  assert.equal(r.cuff.counts[2], 2);
  assert.equal(totals([session], db, 0, 200, 0.25).result.triceps.weighted, 0.5);
  assert.equal(totals([session], db, 101).result.chest.weighted, 0);
});
test('reassignment reclassifies history without rewriting it, including explicit clear', () => {
  const copy = structuredClone(session);
  const catalog = new Map([[ex.id, { ...ex, muscles: { triceps: 0 } }]]);
  assert.equal(totals([session], catalog, 0).result.triceps.weighted, 2);
  catalog.get(ex.id).muscles = {};
  assert.ok(totals([session], catalog, 0).missing.has(ex.id));
  assert.deepEqual(session, copy);
});
test('old defaults and custom roles survive JSON restore', () => {
  const restore = (row) =>
    parseBackup(makeBackup({ exercises: [row], workouts: [] }, '2.0.0')).data.exercises[0];
  assert.equal(mapping(restore(ex)).chest, 0);
  const custom = { ...ex, id: 'custom', muscles: { abs: 2, front: 1, side: 0 }, increment: 1.25 };
  assert.deepEqual(restore(custom), custom);
  assert.throws(() => restore({ ...ex, muscles: { abs: 8 } }));
  assert.throws(() => restore({ ...ex, increment: -1 }));
});

test('supported movements and isolated wrist work distinguish movers from stabilizers', () => {
  const get = id => mapping(SEED_EXERCISES.find(e => e.id === id));
  assert.deepEqual(get('x-kelso-shrug-t-bar'), { mid: 0, lowerTraps: 1, grip: 2, cuff: 2, rear: 2 });
  assert.equal(get('x-chest-supported-t-bar-row').biceps, 1);
  assert.equal(get('x-h-row-machine').mid, 0);
  assert.equal(get('x-h-row-one-handed').mid, 1);
  assert.deepEqual(get('x-wrist-curl-machine'), { flex: 0, grip: 2 });
  assert.deepEqual(get('x-reverse-wrist-curl-machine'), { ext: 0, grip: 2 });
  assert.equal(get('x-reverse-crunch-weighted').inner, 2);
  assert.equal(get('x-cable-external-rotation').cuff, 0);
  assert.equal(get('x-incline-chest-press-machine').upper, 0);
  assert.equal(get('x-incline-push-up-plus').serratus, 0);
  assert.equal(get('x-incline-bench-y-raise').lowerTraps, 0);
  assert.equal(get('x-suitcase-carry-one-hand').ql, 0);
  for (const id of ['x-standing-calf-raise-machine', 'x-standing-calf-raise-smith'])
    assert.equal(get(id).soleus, 0);
  for (const id of ['x-shrug-dumbbell', 'x-hammer-curl-dumbbell', 'x-romanian-deadlift-dumbbell'])
    assert.equal(get(id).grip, 2);
});

test('old and current labels suppress duplicates without losing a hidden historical record', () => {
  const seed = SEED_EXERCISES.find(e => e.id === 'x-suitcase-carry-one-hand');
  const legacy = { id: 'custom-legacy', category: 'cardio', name: 'Carry (Legacy)', hidden: true };
  for (const name of ['Suitcase Carry (One Hand)', 'Suitcase Carry']) {
    const active = { id: 'custom-b', category: 'weight_time', name, muscles: { ql: 0 } };
    const exercises = [legacy, active];
    const workouts = [{ id: 'w', profileId: 'p2', startedAt: 1234567890123,
      exercises: [{ exerciseId: legacy.id, sets: [{ d: 0.0125, t: 20 }] }] }];
    const templates = [{ id: 'routine', exercises: [{ exerciseId: active.id, sets: [{ w: 0, t: 30 }] }] }];
    const { data } = parseBackup(makeBackup({ exercises, workouts, templates }, '2.0.2'), [seed]);
    assert.deepEqual(data.exercises, exercises);
    assert.deepEqual(data.workouts[0].exercises, workouts[0].exercises);
    assert.deepEqual(data.templates, templates);
  }
});

test('catalog label updates retain IDs and preserve edited labels and roles', () => {
  const seed = SEED_EXERCISES.find(e => e.id === 'x-incline-bench-y-raise');
  const restore = name => parseBackup(makeBackup({ workouts: [],
    exercises: [{ ...seed, name, muscles: {} }] }, '2.0.1'), [seed]).data.exercises;
  assert.deepEqual(restore('Incline Bench Y-Raise'), [{ ...seed, muscles: {} }]);
  assert.deepEqual(restore('My raise'), [{ ...seed, name: 'My raise', muscles: {} }]);
});

test('seed upgrade and restore preserve custom IDs, logging formats and explicit clears', () => {
  const row = { id: 'custom-a', name: 'Reverse CRUNCH', category: 'reps', muscles: {} };
  const seed = SEED_EXERCISES.find(e => e.id === 'x-reverse-crunch');
  assert.deepEqual(missingSeeds([row], [seed]), []);
  assert.deepEqual(missingSeeds([{ ...row, category: 'machine' }], [seed]), [seed]);
  const restore = id => parseBackup(makeBackup({
    exercises: [row], workouts: [], templates: [{ id: 't', exercises: [{ exerciseId: id, sets: [] }] }],
  }, '2.0.0'), [seed]).data.exercises;
  assert.deepEqual(restore(row.id), [row]);
  assert.deepEqual(restore(seed.id), [row, seed]);
});

test('timed holds count working rows independently for each profile after legacy restore', () => {
  const exerciseId = 'x-back-extension-isometric';
  const workouts = ['p1', 'p2'].map((profileId, i) => ({
    id: profileId, profileId, startedAt: 1234567890123,
    exercises: [{ exerciseId, sets: [{ type: 'warmup', t: 10 }, ...[15, 80].slice(i).map(t => ({ t, w: 5 }))] }],
  }));
  const { data } = parseBackup(makeBackup({ workouts }, '2.0.0'), SEED_EXERCISES);
  const catalog = new Map(data.exercises.map(e => [e.id, e]));
  for (const [pid, n] of [['p1', 2], ['p2', 1]]) {
    const { result } = totals(data.workouts.filter(w => w.profileId === pid), catalog, 0);
    assert.equal(result.spine.weighted, n);
    assert.equal(result.glutes.weighted, n / 2);
    assert.equal(result.abs.counts[2], n);
    assert.equal(result.abs.weighted, 0);
  }
});

test('muscle trends count distinct local days and selected roles across period boundaries', () => {
  const at = days => new Date(2026, 2, 10 - days, 12).getTime();
  const db = new Map([0, 1, 2].map(r => [r, { muscles: { chest: r } }]));
  const row = (days, role, type = 'normal') => ({
    startedAt: at(days), exercises: [{ exerciseId: role, sets: [{ type }] }],
  });
  const ws = [row(0, 0), row(0, 0), row(6, 1), row(7, 2), row(13, 1), row(14, 0),
    row(41, 0), row(42, 0), row(-1, 0), row(1, 0, 'warmup')].reverse();
  const view = (metric, days = 7, factor = 0.5) =>
    muscleTrends(ws, db, { days, metric, factor, now: at(0) }).result.chest;
  const weighted = view('weighted');
  assert.equal(weighted.value, 2.5);
  assert.equal(weighted.previous, 0.5);
  assert.equal(weighted.trainingDays, 2);
  assert.equal(weighted.last, at(0));
  assert.deepEqual(weighted.weeks.map(w => w.n), [1, 0, 0, 1, 0.5, 2.5]);
  assert.equal(view('0').trainingDays, 1);
  assert.equal(view('1').last, at(6));
  assert.equal(view('2').last, at(7));
  assert.equal(view('2').trainingDays, 0);
  assert.equal(view('2').weeks[4].n, 1);
  assert.equal(view('weighted', 7, 0).trainingDays, 1);
  assert.equal(view('weighted', 14, 0.25).weeks[5].n, 2.25);
  assert.equal(view('1', 0).previous, null);
  assert.equal(view('1', 0).weeks[5].n, 1);
  assert.equal(muscleTrends([], db, { days: 7 }).result.chest.last, null);
});

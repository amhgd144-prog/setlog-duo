import test from 'node:test';
import assert from 'node:assert/strict';
import { sessionsByExercise } from '../setlog/js/core/calc.js';
import { historyTrend } from '../setlog/js/core/progress.js';
import { historyTemplates } from '../setlog/js/core/templates.js';
import { directExercises, plannedEngagement, totals, heatLevel } from '../setlog/js/core/muscles.js';

const card = (...sets) => ({ exerciseId: 'lift', sets });
const workout = (day, ...exercises) => ({ id: 'w' + day, startedAt: day * 86400000, exercises });
const lift = (day, w, r) => workout(day, card({ w, r }));
function trend(list, selected = list.at(-1), category = 'barbell') {
  const sessions = sessionsByExercise(list).get('lift');
  return historyTrend(sessions, selected, selected.exercises[0], category);
}

test('weight wins even if reps change, repeated cards share the best set and future sessions stay out', () => {
  const selected = workout(4, card({ w: 120, r: 1, type: 'warmup' }, { w: 50, r: 30 }, { w: 65, r: 4 }),
    card({ w: 65, r: 6, type: 'failure' }, { w: 65, r: 8, type: 'drop' }));
  const list = [lift(1, 45, 8), lift(2, 60, 9), workout(3, card({ w: 100, r: 1, type: 'warmup' })),
    selected, lift(5, 90, 5)];
  const before = structuredClone(list);
  const { points, results, metric } = trend(list, selected);
  assert.equal(metric, 'weight');
  assert.deepEqual(points.map(p => p.y), [45, 60, 65]);
  assert.deepEqual(results.map(p => [p.id, p.kg, p.r]), [['w2', 60, 9], ['w4', 65, 8]]);
  assert.deepEqual(list, before);
});

test('fixed load uses only reps from matching best sets, including same-day workouts and flat trends', () => {
  const sessions = [lift(1, 50, 9), workout(2, card({ w: 50, r: 14 }, { w: 55, r: 6 })),
    lift(3, 50, 10), lift(3.5, 50, 10)];
  const view = trend(sessions);
  assert.equal(view.metric, 'reps');
  assert.deepEqual(view.points.map(p => p.y), [9, 10, 10]);
  const many = Array.from({ length: 50 }, (_, i) => lift(i, 50.25, i + 1));
  assert.deepEqual(trend(many).points.map(p => p.y), [43,44,45,46,47,48,49,50]);
});

test('unknown weights stay distinct from recorded zero and cannot be compared to known weights', () => {
  const list = [lift(1, 0, 8), lift(2, null, 10), lift(3, undefined, 12)];
  const view = trend(list);
  assert.equal(view.metric, 'reps');
  assert.deepEqual(view.points.map(p => [p.kg, p.y]), [[null,10], [null,12]]);
  assert.equal(trend(list, list[1]).reason, 'mixed');
  assert.equal(trend(list, list[0]).results[0].kg, 0);
  assert.deepEqual(trend(list, list[2], 'reps').points.map(p => p.y), [8,10,12]);
  assert.equal(trend([lift(1, 0, 5), lift(2, 10, 4)]).metric, 'weight');
});

test('limited states never infer a result from a different format or a warm-up', () => {
  const old = workout(1, { ...card({ r: 10 }), category: 'reps' });
  assert.equal(trend([old, lift(2, 20, 8)]).reason, 'single');
  assert.equal(trend([lift(1, 30, 6), workout(2, card({ type: 'warmup', r: 4, w: 15 }))]).reason, 'empty');
  const timed = w => card({ w, t: 30 });
  const list = [workout(1, timed(15)), workout(2, timed(20)), workout(3, timed(20))];
  assert.equal(trend(list, list[1], 'weight_time').metric, 'weight');
  assert.equal(trend(list, list[2], 'weight_time').reason, 'timed');
  assert.equal(trend(list, list[2], 'duration').reason, 'format');
});

test('template choices follow saved links through renames, archives and deletion and ignore name matches', () => {
  const templates = [{ id: 'a', name: 'Lower 1', archived: true }, { id: 'b', name: 'Lower 1' }];
  const ws = ['a', 'a', 'b', null, undefined, 'gone'].map(templateId => ({ templateId, name: 'Lower 1' }));
  const options = historyTemplates(ws, templates);
  assert.deepEqual(options.map(o => [o.id, o.count]), [['a', 2], ['b', 1], ['gone', 1]]);
  assert.equal(new Set(options.map(o => o.label)).size, 3);
  templates[0].name = 'Renamed';
  assert.equal(historyTemplates(ws, templates)[0].label, 'Renamed');
  assert.deepEqual(historyTemplates([{ name: 'Lower 1' }], templates), []);
});

test('planned engagement matches weighted logs across repeat, missing, hidden and overridden entries', () => {
  const bench = { id: 'x-bench-press-barbell', name: 'Bench' };
  const custom = { id: 'custom', name: 'A lift', muscles: { chest: 0, front: 1, traps: 2 } };
  const hidden = { ...custom, id: 'other', hidden: true };
  const db = new Map([bench, custom, hidden].map(ex => [ex.id, ex]));
  const entries = [bench.id, custom.id, 'unknown', hidden.id, bench.id].map(exerciseId =>
    ({ exerciseId, sets: [{ type: 'warmup' }, {}, { type: 'drop' }] }));
  const plan = plannedEngagement(entries, db);
  const logged = totals([workout(1, ...entries)], db, 0).result;
  for (const [k, value] of Object.entries(plan)) assert.equal(value, logged[k].weighted);
  assert.equal(plan.chest, 8);
  assert.equal(plan.front, 4);
  assert.equal(plan.traps, 0);
  assert.deepEqual([0, 4, 8].map(v => heatLevel(v, 8)), [0, 3, 5]);
  assert.deepEqual(directExercises(db, 'chest'), [custom, bench]);
  assert.deepEqual(directExercises(db, 'front'), []);
  assert.deepEqual(directExercises(db, 'traps'), []);
  bench.muscles = {};
  assert.deepEqual(directExercises(db, 'chest'), [custom]);
  assert.equal(plannedEngagement(entries, db).chest, 4);
  assert.equal(plannedEngagement([], db).chest, 0);
});

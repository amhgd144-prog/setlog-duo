import test from 'node:test';
import assert from 'node:assert/strict';
import { unloggedExercises, filterByProfile } from '../setlog/js/core/duo.js';
import { sessionsByExercise } from '../setlog/js/core/calc.js';
import { workoutRecap } from '../setlog/js/core/recap.js';
import { muscleTrends } from '../setlog/js/core/muscles.js';
import { backupDue } from '../setlog/js/core/backup.js';
import { DAY, addDays, startOfDay } from '../setlog/js/core/units.js';

test('Finish separates blank, invalid, checked and saveable unchecked exercises', () => {
  const pending = { r: '8' };
  const exercises = [[], [{ tpl: { r: 10 } }], [{ w: '25' }], [{ done: true }, {}], [pending]]
    .map((sets, id) => ({ id, exerciseId: 'curl', sets }));
  const result = unloggedExercises({ profileId: 'p2', exercises }, [{ set: pending }]);
  assert.deepEqual(result.map(({ entry, ids }) => [entry.id, ids]), [[0, ['p2']], [1, ['p2']], [2, ['p2']]]);
});

test('Finish respects independent Duo lanes, explicit skips and repeated cards', () => {
  const empty = { sets: [] }, skipped = { skipped: true, sets: [] }, done = { sets: [{ done: true }] };
  const exercises = [[done, empty], [skipped, skipped], [empty, empty], [empty, skipped]]
    .map(([p1, p2]) => ({ exerciseId: 'row', byProfile: { p1, p2 } }));
  assert.deepEqual(unloggedExercises({ exercises }, []).map(r => r.ids), [['p2'], ['p1','p2'], ['p1']]);
});

test('shared reminder waits for three records and respects export and snooze boundaries', () => {
  const now = 30 * DAY;
  assert.equal(backupDue(2, {}, now), false);
  assert.equal(backupDue(3, {}, now), true);
  for (const [key, days] of [['lastBackupAt', 14], ['backupSnoozedAt', 7]]) {
    const meta = { [key]: now - days * DAY };
    assert.equal(backupDue(3, meta, now), false);
    assert.equal(backupDue(3, meta, now + 1), true);
  }
});

const library = new Map([['x', { category: 'machine', muscles: { chest: 0, front: 1, grip: 2 } }]]);
const entry = (sets, category = 'machine') => ({ exerciseId: 'x', sets, category });
const session = (id, startedAt, exercises, profileId = 'p1') => ({ id, startedAt, exercises, profileId });
const rep = (r, w = 40) => ({ r, w });
const recap = (w, history) => workoutRecap(w, sessionsByExercise(filterByProfile(history, w.profileId)), library, 'epley');

test('recap merges repeated movements and skips other people, formats, warm-ups and future records', () => {
  const warm = { ...rep(50), type: 'warmup' };
  const workout = session('now', 50, [entry([rep(8),warm]), entry([rep(11)])]);
  const a = recap(workout, [workout, session('other', 40, [entry([rep(15)])], 'p2'),
    session('future', 60, [entry([rep(21)])]), session('warm', 30, [entry([warm])]),
    session('wrong', 25, [entry([rep(20)], 'reps')]), session('old', 23, [entry([rep(7)]), entry([rep(9)])])]);
  assert.equal(a.rows.length, 1);
  assert.deepEqual(a.rows[0].change, { metric: 'reps', delta: 2 });
  assert.deepEqual([a.up, a.same, a.down], [1, 0, 0]);
  assert.deepEqual(a.muscles, [{ name: 'Chest', n: 2 }, { name: 'Front delts', n: 1 }]);
});

test('recap handles first use, changed loads, assistance, timed work and cardio without forcing mixed comparisons', () => {
  const compare = (category, now, prev) => recap(session('a', 2, [entry([now], category)]),
    [session('b', 1, [entry([prev], category)])]).rows[0].change;
  assert.equal(compare('machine', rep(8, 50), rep(9)).metric, 'e1rm');
  assert.equal(compare('reps', rep(7), rep(10)).delta, -3);
  assert.equal(compare('assisted_bw', rep(8, 20), rep(8, 30)).delta, 10);
  assert.equal(compare('assisted_bw', rep(7, 20), rep(8, 30)), null);
  assert.equal(compare('weight_time', { t: 60, w: 2 }, { t: 60, w: 2 }).delta, 0);
  assert.equal(compare('weight_time', { t: 60, w: 1 }, { t: 40, w: 2 }), null);
  assert.equal(compare('duration', { t: 30 }, { t: 45 }).delta, -15);
  assert.equal(compare('cardio', { d: 4 }, { d: 2 }).delta, 2);
  assert.equal(compare('cardio', { t: 50 }, { d: 2 }), null);
  assert.equal(recap(session('a', 2, [entry([rep(8)])]), []).rows[0].change, null);
});

test('weekly baseline respects role, secondary factor and blank weeks independently of period', () => {
  const now = Date.now();
  const data = [55, 41, 13, 7, 6, 0].map(days => session(days, addDays(startOfDay(now), -days), [entry([rep(9)])]));
  const get = (metric, days, workouts = data) => muscleTrends(workouts, library, { metric, days, now, factor: 0.25 }).result;
  for (const days of [0, 7, 14, 90]) {
    const a = get('weighted', days);
    assert.deepEqual(a.chest.baseline, { count: 5, average: 0.6, recent: 2, delta: 1.4 });
    assert.equal(a.front.baseline.delta, 0.35);
    assert.equal(a.grip.baseline.recent, 0);
    assert.equal(get('2', days).grip.baseline.recent, 2);
    assert.equal(get('0', days).front.baseline.recent, 0);
  }
  assert.equal(get('1', 7, data.slice(-3)).front.baseline.average, null);
  assert.equal(get('1', 7, data.slice(-4)).front.baseline.count, 1);
});

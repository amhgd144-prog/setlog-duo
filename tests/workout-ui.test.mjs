import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSetIndex, exerciseProgress, hasRemainingSets } from '../setlog/js/core/duo.js';
import { comparisonRows } from '../setlog/js/core/sessions.js';

const lane = (...flags) => ({ sets: flags.map(done => ({ done })) });

test('next set follows the first gap, including after undo and completion', () => {
  const entry = lane(true, false, true);
  assert.equal(nextSetIndex(entry), 1);
  entry.sets[1].done = true;
  assert.equal(nextSetIndex(entry), -1);
  entry.sets[0].done = false;
  assert.equal(nextSetIndex(entry), 0);
  assert.equal(nextSetIndex(lane()), -1);
  assert.deepEqual(exerciseProgress(entry, 'p2'), [{ id: 'p2', done: 2, total: 3 }]);
});

test('jump counts and cues remain independent for unequal Duo lanes', () => {
  const byProfile = { p1: lane(true), p2: lane(false, false, true) };
  assert.deepEqual(exerciseProgress({ byProfile }), [
    { id: 'p1', done: 1, total: 1 }, { id: 'p2', done: 1, total: 3 },
  ]);
  assert.equal(nextSetIndex(byProfile.p1), -1);
  assert.equal(nextSetIndex(byProfile.p2), 0);
  byProfile.p2.skipped = true;
  assert.equal(nextSetIndex(byProfile.p2), -1);
  assert.deepEqual(exerciseProgress({ byProfile }), [{ id: 'p1', done: 1, total: 1 }]);
});

test('Remaining keeps an unfinished partner and omits completed and fully skipped cards', () => {
  const byProfile = { p1: lane(true), p2: lane(true, false, true) };
  const remaining = () => hasRemainingSets(exerciseProgress({ byProfile }));
  assert.equal(remaining(), true);
  byProfile.p2.skipped = true;
  assert.equal(remaining(), false);
  byProfile.p1.skipped = true;
  assert.equal(remaining(), false);
  byProfile.p2.skipped = false;
  assert.equal(remaining(), true);
  byProfile.p2.sets[1].done = true;
  assert.equal(remaining(), false);
});

test('Remaining includes an empty participating lane and preserves duplicate exercise instances', () => {
  const duplicate = (id, ...done) => ({ id, exerciseId: 'bench', ...lane(...done) });
  const entries = [duplicate('first', true), duplicate('second', false), duplicate('third')];
  const remaining = () => entries.filter(e => hasRemainingSets(exerciseProgress(e, 'p2'))).map(e => e.id);
  assert.deepEqual(remaining(), ['second', 'third']);
  entries[0].sets[0].done = false;
  entries[1].sets[0].done = true;
  assert.deepEqual(remaining(), ['first', 'third']);
  assert.deepEqual(entries.map(e => e.id), ['first', 'second', 'third']);
});

test('Last time aligns by logged position without trimming, padding data or mixing types', () => {
  const a = { type: 'warmup', w: 7.5, r: 13 }, b = { t: 45 }, c = { t: 33 };
  const left = { entry: { sets: [a] } }, right = { entry: { sets: [b, c] } };
  assert.deepEqual(comparisonRows([left, right]), [[a, b], [null, c]]);
  assert.deepEqual(comparisonRows([right, left]), [[b, a], [c, null]]);
  assert.deepEqual(comparisonRows([left]), [[a]]);
  assert.deepEqual(comparisonRows([]), []);
});

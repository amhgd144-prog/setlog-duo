import test from 'node:test';
import assert from 'node:assert/strict';
import { nextSetIndex, exerciseProgress } from '../setlog/js/core/duo.js';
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

test('Last time aligns by logged position without trimming, padding data or mixing types', () => {
  const a = { type: 'warmup', w: 7.5, r: 13 }, b = { t: 45 }, c = { t: 33 };
  const left = { entry: { sets: [a] } }, right = { entry: { sets: [b, c] } };
  assert.deepEqual(comparisonRows([left, right]), [[a, b], [null, c]]);
  assert.deepEqual(comparisonRows([right, left]), [[b, a], [c, null]]);
  assert.deepEqual(comparisonRows([left]), [[a]]);
  assert.deepEqual(comparisonRows([]), []);
});

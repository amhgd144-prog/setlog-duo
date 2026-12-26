import test from 'node:test';
import assert from 'node:assert/strict';
import { exerciseComplete, unfinishedFirst } from '../setlog/js/core/duo.js';

const lane = (...flags) => ({ sets: flags.map(done => ({ done })) });

test('finished cards move after folding and return when reopened for more work', () => {
  const entries = [false, true, false, true].map((done, id) => ({ id, ...lane(done) }));
  const order = (...ids) => unfinishedFirst(entries, new Set(ids)).map(e => e.id);
  assert.deepEqual(order(), [0, 1, 2, 3]);
  assert.deepEqual(order(3, 1), [0, 2, 1, 3]);
  entries[1].sets.push({ done: false });
  assert.deepEqual(order(1, 3), [0, 1, 2, 3]);
  assert.deepEqual(entries.map(e => e.id), [0, 1, 2, 3]);
});

test('Duo waits for every participating lane and ignores skipped lanes', () => {
  const byProfile = { p1: lane(true), p2: lane(true, false) };
  const done = () => exerciseComplete({ byProfile });
  assert.equal(done(), false);
  byProfile.p2.sets[1].done = true;
  assert.equal(done(), true);
  byProfile.p2 = lane();
  assert.equal(done(), false);
  byProfile.p2.skipped = true;
  assert.equal(done(), true);
  byProfile.p1.skipped = true;
  assert.equal(done(), false);
});

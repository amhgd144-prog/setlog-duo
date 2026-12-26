import test from 'node:test';
import assert from 'node:assert/strict';
import { liveChange, newSetDraft } from '../setlog/js/core/drafts.js';

const compare = (fields, prev, cat = 'barbell', unit = 'kg') =>
  liveChange(newSetDraft('normal', fields), prev, cat, { unit });

test('live comparison uses each supplied baseline and updates as fields change', () => {
  const row = { w: '60', r: '12' };
  const a = { w: 60, r: 10 };
  assert.deepEqual(compare(row, a), { delta: 2, unit: 'reps' });
  assert.equal(compare(row, { w: 60, r: 13 }).delta, -1);
  assert.equal(compare({ ...row, r: '10' }, a).delta, 0);
  assert.deepEqual(compare({ ...row, w: '62.5' }, a), { delta: 2.5, unit: 'kg' });
  assert.equal(compare({ ...row, w: '132.3' }, a, 'barbell', 'lb').delta, 2);
  assert.equal(compare({ ...row, w: '' }, a), null);
  assert.equal(compare(row, null), null);
});

test('timed, assisted, reps and special sets', () => {
  assert.deepEqual(compare({ t: '105' }, { t: 70 }, 'duration'), { delta: -5, unit: 's' });
  assert.equal(compare({ w: '5', t: '35' }, { w: 5, t: 30 }, 'weight_time').delta, 5);
  assert.equal(compare({ w: '5', r: '8' }, { w: 10, r: 9 }, 'assisted_bw').delta, -5);
  assert.equal(compare({ r: '10' }, { r: 8 }, 'reps').delta, 2);
  assert.equal(compare({ t: '30' }, { t: 20 }, 'cardio'), null);
  for (const type of ['warmup', 'drop', 'failure']) {
    assert.equal(compare({ r: '8' }, { type, r: 7 }, 'reps'), null);
    assert.equal(compare({ type, r: '8' }, { type, r: 7 }, 'reps')?.delta, type === 'failure' ? 1 : undefined);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { copyLastSet, draftToSet, newSetDraft, setToDraft } from '../setlog/js/core/drafts.js';
import { restTiming, normalizeActiveDraft, hasAnyRunningRest } from '../setlog/js/core/duo.js';

const settings = { unit: 'lb', distUnit: 'mi' };
test('copy preserves imported precision, destination identity and separate effort', () => {
  const source = setToDraft({ w: 37.12345, r: 8, rpe: 9 }, settings);
  source.done = true;
  const next = newSetDraft('failure');
  const sets = [source, next];
  assert.ok(copyLastSet(sets, 'barbell', settings));
  assert.equal(sets.length, 2);
  assert.equal(sets[1], next);
  assert.equal(next.type, 'failure');
  assert.equal(next.rpe, '');
  assert.equal(next.done, false);
  assert.equal(next.r, '8');
  assert.equal(draftToSet(next, settings).w, 37.12345);
  assert.notEqual(source.orig.w, next.orig.w);
  assert.equal(copyLastSet(sets, 'barbell', settings), false);
});

test('copy only fills a fresh destination in the selected lane', () => {
  const p1 = [newSetDraft('normal', { done: true, w: '15', t: '130' })];
  const p2 = [newSetDraft('normal', { done: true, w: '5', t: '20' }), newSetDraft('normal', { t: '25' })];
  assert.equal(copyLastSet(p2, 'weight_time', settings), false);
  assert.ok(copyLastSet(p1, 'weight_time', settings));
  assert.equal(p1[1].done, false);
  assert.notEqual(p1[0].id, p1[1].id);
  assert.equal(p1[1].t, '130');
  assert.equal(p1[1].w, '15');
  assert.equal(p2[1].t, '25');
  assert.equal(copyLastSet([], 'reps', settings), false);
});

test('rest elapsed survives target adjustment, expiry and draft recovery', () => {
  const timer = { start: 1000, end: 61000, total: 60 };
  assert.deepEqual(restTiming(timer, 21500), { remaining: 40, elapsed: 20, overtime: 0 });
  timer.end += 15000;
  timer.total += 15;
  assert.equal(restTiming(timer, 21500).elapsed, 20);
  const duo = normalizeActiveDraft({ mode: 'duo', rests: { p1: { ...timer, expired: true }, p2: timer } });
  assert.deepEqual(restTiming(duo.rests.p1, 91000), { remaining: 0, elapsed: 90, overtime: 15 });
  assert.ok(hasAnyRunningRest(duo));
  duo.rests.p2 = null;
  assert.equal(hasAnyRunningRest(duo), false);
  assert.equal(hasAnyRunningRest({ rest: duo.rests.p1 }), false);
  assert.equal(restTiming({ end: 61000, total: 60 }, 16000).elapsed, 15);
});

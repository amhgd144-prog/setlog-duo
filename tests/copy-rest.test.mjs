import test from 'node:test';
import assert from 'node:assert/strict';
import { previousSetsFrom } from '../setlog/js/core/sessions.js';
import { appendSet, computePrev, entryToDraft, copyLastSet, draftToSet, newSetDraft, setToDraft } from '../setlog/js/core/drafts.js';
import { restTiming, normalizeActiveDraft, hasAnyRunningRest } from '../setlog/js/core/duo.js';

const settings = { unit: 'lb', distUnit: 'mi' };
const kg = { unit: 'kg', distUnit: 'km' };
const older = [{ w: 70, r: 10 }, { w: 72, r: 9 }, { w: 91, r: 8 }];
const latest = [{ w: 50, r: 10 }, { w: 52, r: 9 }];

test('a third planned row stays empty after two sets, even with a saved target or edited second row', () => {
  const { sets } = entryToDraft({ sets: older }, kg, { asTemplateTargets: true });
  sets[1].w = '55';
  const rows = computePrev(sets, latest, kg);
  assert.deepEqual(rows.map(row => row.prev), [...latest, null]);
  assert.deepEqual(rows.map(row => [row.ph.w, row.ph.r]), [['50', '10'], ['52', '9'], ['', '']]);
  assert.equal(computePrev(sets, null, kg)[2].ph.w, '91'); // first use
  assert.equal(computePrev(sets, latest, kg, false)[2].ph.w, '91'); // non-workout editor
  appendSet(sets, 'barbell', rows[2].ph);
  assert.equal(sets[3].w, '');
  assert.equal(sets[3].r, '');
});

test('Same template respects recent warm-up and working counts in an active workout', () => {
  const warm = { type: 'warmup', w: 20, r: 8 };
  const sessions = [
    { startedAt: 2, templateId: 'B', entry: { sets: [warm, ...latest] } },
    { startedAt: 1, templateId: 'A', entry: { sets: [warm, warm, ...older] } },
  ];
  const opts = { templateId: 'A', limitToLatest: true };
  assert.deepEqual(previousSetsFrom(sessions, opts), [warm, ...older.slice(0, 2)]);
  assert.equal(previousSetsFrom(sessions, { ...opts, before: 2 }).length, 5);
  const sets = [newSetDraft('warmup'), newSetDraft('normal', { tpl: older[0] })];
  assert.deepEqual(computePrev(sets, latest, kg).map(r => r.ph.w), ['', '50']);
  assert.deepEqual(computePrev(sets, [warm], kg).map(r => r.ph.w), ['20', '']);
  assert.equal(computePrev(sets, [], kg)[1].ph.w, '');
});

test('Add set snapshots the preceding visible values per lane and leaves completion and effort behind', () => {
  const p1 = [newSetDraft(), newSetDraft('drop', { w: '62.5', rpe: '9' })];
  const p2 = [newSetDraft(), newSetDraft()];
  appendSet(p1, 'barbell', computePrev(p1, latest, kg)[1].ph);
  assert.equal(p2.length, 2);
  appendSet(p2, 'barbell', computePrev(p2, older, kg)[1].ph);
  p1[1].w = '80';
  assert.deepEqual([p1[2].w, p1[2].r, p1[2].type], ['62.5', '9', 'drop']);
  assert.deepEqual([p2[2].w, p2[2].r], ['72', '9']);
  assert.equal(computePrev(p2, older, kg)[2].prev.w, 91);
  assert.equal(p1[2].rpe, '');
  assert.equal(p1[2].done, false);
  assert.notEqual(p1[1].id, p1[2].id);
});

test('Add set preserves exact converted weight, distance and time without copying metadata', () => {
  for (const [cat, values] of [['weight_time', { w: 37.12345, t: 92 }], ['cardio', { d: 1.234567, t: 125 }]]) {
    const source = setToDraft({ ...values, type: 'failure', rpe: 8 }, settings);
    const sets = [newSetDraft()];
    appendSet(sets, cat, source);
    Object.assign(sets[1], { done: true, completedAt: 123, rpe: '9' });
    appendSet(sets, cat);
    assert.deepEqual(draftToSet(sets[2], settings), { id: sets[2].id, type: 'normal', ...values });
    assert.equal(sets[2].completedAt, undefined);
    assert.notEqual(sets[2].orig, sets[1].orig);
  }
});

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

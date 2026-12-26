import test from 'node:test';
import assert from 'node:assert/strict';
import { recoverDraft, validDraft } from '../setlog/js/core/recovery.js';
import { normalizeActiveDraft } from '../setlog/js/core/duo.js';

const row = { id: 'set', w: '62,', done: false };
const solo = { id: 'a', startedAt: 1, updatedAt: 2,
  exercises: [{ exerciseId: 'bench', sets: [row] }] };
const duo = { ...solo, mode: 'duo', profileIds: ['p1', 'p2'],
  exercises: [{ exerciseId: 'bench', byProfile: {
    p1: { sets: [row], notes: 'left' }, p2: { skipped: true, sets: [] },
  } }], rests: { p2: { start: 1, end: 60001, total: 60 } } };

for (const a of [solo, duo]) {
  test((a.mode || 'legacy Solo') + ' chooses intact copies before migration', () => {
    const latest = { ...a, updatedAt: 3 };
    const bad = { ...a, updatedAt: 4, exercises: [null] };
    assert.equal(recoverDraft({ active: a }, latest, []), latest);
    assert.equal(recoverDraft({ active: latest }, a, []), latest);
    assert.equal(recoverDraft({ active: bad }, a, []), a);
    assert.equal(recoverDraft({ active: a }, bad, []), a);
    assert.equal(recoverDraft({ active: bad, activePrevious: a }, bad, []), a);
    assert.equal(recoverDraft({ activePrevious: a, closedActive: a.id }, a, []), null);
    assert.equal(recoverDraft({}, a, [a.mode ? { duoGroupId: a.id } : { id: a.id }]), null);
  });
}

test('legacy profiles, incomplete text and missing legacy Duo lane survive', () => {
  assert.equal(normalizeActiveDraft(recoverDraft({}, solo, [])).profileId, 'p1');
  const old = structuredClone(duo);
  delete old.profileIds;
  delete old.exercises[0].byProfile.p2;
  const recovered = recoverDraft({}, old, []);
  assert.equal(recovered.exercises[0].byProfile.p1.sets[0].w, '62,');
  assert.equal(recovered.rests.p2.total, 60);
  assert.equal(recoverDraft({ active: duo }, old, []), duo);
  assert.equal(validDraft({ ...duo, profileIds: ['p2', 'p2'] }), false);
  assert.equal(validDraft({ ...duo, rests: { p1: {} } }), false);
  old.exercises[0].byProfile.p1.notes = {};
  assert.equal(recoverDraft({}, old, []), null);
});

// Exercise the real store and database adapter with a small transactional test
// double. A failed second put must abort the first, including on reconnect.
const mirror = new Map();
let fail = false, records = { kv: new Map(), workouts: new Map() };
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  setItem: (k, v) => mirror.set(k, v), removeItem: k => mirror.delete(k),
} });
globalThis.indexedDB = { open() {
  const request = { result: { transaction(names) {
    const next = structuredClone(records);
    let aborted = false;
    const tx = {
      abort() { aborted = true; },
      objectStore(name) {
        assert.ok(names.includes(name));
        return {
          put(value, key = value.id) {
            if (fail && name === 'workouts' && value.profileId === 'p2') throw Error('write failed');
            next[name].set(key, structuredClone(value));
          },
          delete(key) { next[name].delete(key); },
        };
      },
    };
    queueMicrotask(() => { if (!aborted) { records = next; tx.oncomplete(); } });
    return tx;
  } } };
  queueMicrotask(() => request.onsuccess());
  return request;
} };
const m = await import('../setlog/js/store.js');
m.ui.toast = () => {};
m.S.exercises.set('bench', { id: 'bench', category: 'barbell', name: 'Bench' });

for (const mode of ['solo', 'duo']) {
  test(mode + ' failed finish retains draft, retry commits once and clears both snapshots', async () => {
    const a = m.startWorkout({ mode, profileId: 'p2' });
    m.addEntries(a, ['bench']);
    const entry = a.exercises[0];
    const lanes = mode === 'duo' ? Object.values(entry.byProfile) : [entry];
    lanes.forEach((l, i) => Object.assign(l.sets[0], { done: true, w: String(50 + i), r: '8' }));
    m.touchActive();
    await m.flushActive();
    assert.equal(records.kv.get('activePrevious').id, a.id);
    const n = records.workouts.size;
    fail = true;
    assert.equal(await m.finishActive(), null);
    assert.equal(m.S.active, a);
    assert.ok(m.S.draftWarning);
    assert.equal(records.workouts.size, n);
    assert.equal(m.S.workouts.length, n);
    assert.equal(records.kv.get('active').id, a.id);
    assert.equal(JSON.parse(mirror.get('setlog.active')).id, a.id);
    fail = false;
    const [saved, duplicate] = await Promise.all([m.finishActive(), m.finishActive()]);
    assert.equal(saved.mode, mode);
    assert.equal(duplicate, null);
    assert.equal(records.workouts.size, n + lanes.length);
    assert.equal(m.S.workouts.length, records.workouts.size);
    assert.equal(records.kv.has('activePrevious'), false);
    assert.equal(records.kv.has('active'), false);
    assert.equal(mirror.has('setlog.active'), false);
  });
}

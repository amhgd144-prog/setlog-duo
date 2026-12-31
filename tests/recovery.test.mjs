import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, parseBackup } from '../setlog/js/core/backup.js';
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
let fail = false, records = {
  kv: new Map(), workouts: new Map(), measurements: new Map(), templates: new Map(), exercises: new Map(),
};
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
  setItem: (k, v) => mirror.set(k, v), removeItem: k => mirror.delete(k),
} });
globalThis.indexedDB = { open() {
  const request = { result: { transaction(names) {
    const next = structuredClone(records);
    const reads = [];
    let aborted = false;
    const tx = {
      abort() { aborted = true; },
      objectStore(name) {
        assert.ok(names.includes(name));
        return {
          add(value) {
            if (next[name].has(value.id) || (fail && name === 'templates' && value.name === 'Day 2')) throw Error('add failed');
            next[name].set(value.id, structuredClone(value));
          },
          put(value, key = value.id) {
            if (fail && name === 'workouts' && value.profileId === 'p2') throw Error('write failed');
            next[name].set(key, structuredClone(value));
          },
          delete(key) { next[name].delete(key); },
          get(key) { return { result: structuredClone(next[name].get(key)) }; },
          getAll() {
            const request = { result: structuredClone([...next[name].values()]) };
            reads.push(request);
            return request;
          },
          clear() { next[name].clear(); },
        };
      },
    };
    queueMicrotask(() => {
      for (const request of reads) request.onsuccess?.();
      if (aborted) return tx.onabort();
      records = next;
      tx.oncomplete();
    });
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
    lanes.forEach((l, i) => Object.assign(l.sets[0], { done: true, completedAt: a.startedAt + i, w: String(50 + i), r: '8' }));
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
    const workouts = mode === 'duo' ? saved.results.map(r => r.workout) : [saved.workout];
    workouts.forEach((w, i) => assert.equal(records.workouts.get(w.id).exercises[0].sets[0].completedAt, a.startedAt + i));
    assert.equal(duplicate, null);
    assert.equal(records.workouts.size, n + lanes.length);
    assert.equal(m.S.workouts.length, records.workouts.size);
    assert.equal(records.kv.has('activePrevious'), false);
    assert.equal(records.kv.has('active'), false);
    assert.equal(mirror.has('setlog.active'), false);
  });
}

test('hiding p2 resets navigation choices, preserves linked history and round-trips in JSON', async () => {
  const workouts = ['p1', 'p2'].map((profileId, i) => ({
    id: 'saved-' + i, profileId, duoGroupId: 'link', startedAt: 100, endedAt: 200,
    exercises: [{ exerciseId: 'bench', notes: profileId, sets: [{ w: 40 + i, r: 10 }] }],
  }));
  const measurements = [{ id: 'weight', type: 'bodyweight', at: 99, profileId: 'p2', value: 71.23 }];
  const profiles = [{ id: 'p1', name: 'A' }, { id: 'p2', name: 'B', color: '#123456' }];
  await m.replaceAllData({ exercises: [{ id: 'bench', category: 'barbell', name: 'Bench' }],
    workouts, measurements, kv: { activeProfile: 'p2', profiles } });
  assert.equal(m.S.settings.duoEnabled, true); // pre-2.0.23
  assert.equal(m.S.activeProfile, 'p2');
  m.setSetting('duoEnabled', false);
  assert.equal(m.S.activeProfile, 'p1');
  assert.equal(mirror.get('setlog.activeProfile'), 'p1');
  m.setActiveProfile('p2');
  assert.equal(m.S.activeProfile, 'p1');
  assert.deepEqual(m.profiles().map(p => p.id), ['p1']);
  assert.equal(m.pairedDuoWorkout(workouts[0]), null);
  const saved = parseBackup(makeBackup(m.snapshot(), m.APP_VERSION)).data;
  assert.deepEqual(saved.workouts, workouts);
  assert.deepEqual(saved.measurements, measurements);
  saved.kv.activeProfile = 'p2'; // stale profile selection
  await m.replaceAllData(saved);
  assert.equal(m.S.activeProfile, 'p1');
  assert.equal(m.S.settings.duoEnabled, false);
  const a = m.startWorkout({ mode: 'duo', profileId: 'p2' });
  assert.equal(a.mode, 'solo');
  assert.equal(a.profileId, 'p1');
  m.setSetting('duoEnabled', true);
  assert.equal(m.S.active, a);
  assert.deepEqual(m.profiles()[1], profiles[1]);
  assert.deepEqual(m.measurementsFor('p2'), measurements);
  assert.deepEqual(m.pairedDuoWorkout(workouts[0]), workouts[1]);
  await m.discardActive();
});

test('only a primary Solo draft allows hiding and its typed values survive', async () => {
  for (const [mode, profileId, canHide] of [['solo', 'p1', true], ['solo', 'p2', false], ['duo', 'p1', false]]) {
    m.setSetting('duoEnabled', true);
    const draft = m.startWorkout({ mode, profileId });
    m.addEntries(draft, ['bench']);
    const entry = draft.exercises[0];
    (entry.byProfile?.p2 || entry).sets[0].w = '62,';
    m.touchActive();
    await m.flushActive();
    const before = structuredClone(draft);
    m.setSetting('duoEnabled', false);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(m.S.settings.duoEnabled, !canHide);
    assert.equal(records.kv.get('settings').duoEnabled, !canHide);
    assert.deepEqual(m.S.active, before);
    await m.discardActive();
  }
});

test('History exercise graphs default on and preserve explicit opt-out in JSON', async () => {
  await m.replaceAllData({ kv: { settings: {} } });
  assert.equal(m.S.settings.historyTrends, true);
  m.setSetting('historyTrends', false);
  await m.replaceAllData(parseBackup(makeBackup(m.snapshot(), m.APP_VERSION)).data);
  assert.equal(m.S.settings.historyTrends, false);
});

test('legacy layout preferences disappear on restore without changing theme or visibility', async () => {
  for (const flags of [{}, { classicUI: true }, { classicUI: false }, { newUI: true },
    { newUI: false }, { newUI: 'true', classicUI: true }]) {
    const settings = { ...flags, theme: 'dark', duoEnabled: false };
    await m.replaceAllData({ kv: { settings } });
    const saved = parseBackup(makeBackup(m.snapshot(), m.APP_VERSION)).data.kv.settings;
    for (const current of [m.S.settings, saved]) {
      assert.equal('newUI' in current, false);
      assert.equal('classicUI' in current, false);
      assert.equal(current.theme, 'dark');
      assert.equal(current.duoEnabled, false);
    }
  }
});

test('shared theme changes keep both running lanes and timers intact', async () => {
  await m.replaceAllData({ exercises: [{ id: 'bench', category: 'barbell', name: 'Bench' }], kv: {} });
  const draft = m.startWorkout({ mode: 'duo' });
  m.addEntries(draft, ['bench']);
  const { p1, p2 } = draft.exercises[0].byProfile;
  Object.assign(p1.sets[0], { w: '60', r: '8', done: true });
  p2.sets[0].w = '42,';
  m.startRest(60, 'Bench', 'p1');
  m.startRest(120, 'Bench', 'p2');
  await m.flushActive();
  const expected = structuredClone(draft);
  for (const theme of ['dark', 'light', 'system']) {
    m.setSetting('theme', theme);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(records.kv.get('settings').theme, theme);
    assert.deepEqual(m.S.active, expected);
    assert.deepEqual(records.kv.get('active'), expected);
  }
  await m.discardActive();
});

test('a failed folder import leaves no partial templates or new exercises and retry preserves Duo', async () => {
  const ex = { id: 'c-hold', name: 'Hold', category: 'duration', bodyPart: 'arms' };
  const entry = { exerciseId: ex.id, sets: [{ type: 'normal', t: 10 }], supersetId: 'g1' };
  const folder = { name: 'Split', newExercises: [ex], templates: ['Day 1', 'Day 2'].map(name => ({
    name, notes: 'A', exercises: [entry, entry],
  })) };
  const active = m.startWorkout({ mode: 'duo' });
  m.addEntries(active, ['bench']);
  active.exercises[0].byProfile.p2.sets[0].r = '7';
  await m.flushActive();
  const before = structuredClone(records);
  fail = true;
  await assert.rejects(m.importTemplateFolder(folder), /add failed/);
  fail = false;
  assert.deepEqual(records, before);
  assert.equal(m.S.exercises.has(ex.id), false);
  assert.equal(m.S.templates.length, 0);
  await m.importTemplateFolder(folder);
  assert.deepEqual(records.kv, before.kv);
  assert.deepEqual(records.workouts, before.workouts);
  assert.equal(m.S.active, active);
  assert.deepEqual(records.exercises.get(ex.id), ex);
  const templates = [...records.templates.values()];
  assert.deepEqual(templates, m.S.templates);
  assert.equal(templates.length, 2);
  assert.notEqual(templates[0].exercises[0].supersetId, templates[1].exercises[0].supersetId);
  for (const t of templates) {
    assert.equal(t.folder, folder.name);
    assert.equal(t.exercises[0].supersetId, t.exercises[1].supersetId);
  }
  await assert.rejects(m.importTemplateFolder(folder), /unavailable/);
  assert.equal(records.templates.size, 2);
  assert.equal(parseBackup(makeBackup(m.snapshot(), m.APP_VERSION)).data.templates.length, 2);
  await m.discardActive();
});

test('unfiled cleanup rechecks saved history, removes only reviewed copies and undoes with original IDs', async () => {
  const plans = Array.from({ length: 4 }, (_, i) => ({
    id: 'plan-' + i, folder: 'Week', name: 'Plan ' + i, exercises: [{ exerciseId: 'bench', sets: [{ r: 8 }] }],
  }));
  const copies = plans.map(t => ({ ...t, id: 'copy-' + t.id, folder: '' }));
  m.S.templates = [...plans, ...copies];
  records.templates = new Map(m.S.templates.map(t => [t.id, structuredClone(t)]));
  records.workouts.set('other-window', { id: 'other-window', profileId: 'p2', templateId: copies[3].id });
  const before = structuredClone(records);
  await assert.rejects(m.removeUnfiledCopies(copies));
  assert.deepEqual(records, before);
  assert.equal(m.S.templates.length, 8);
  const reviewed = copies.slice(0, 3);
  await m.removeUnfiledCopies(reviewed);
  assert.deepEqual(m.S.templates, [...plans, copies[3]]);
  assert.deepEqual([...records.templates.values()], m.S.templates);
  await m.undoRemoveCopies(reviewed);
  assert.deepEqual(records, before);
  assert.equal(m.S.templates.length, 8);
});

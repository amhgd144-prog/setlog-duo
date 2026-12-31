import test from 'node:test';
import assert from 'node:assert/strict';
import { inflateSync, deflateSync } from 'node:zlib';
import { encodeFolder, isShareHash } from '../setlog/js/core/share.js';
import { parseSharedFolder, parseSharedTemplate } from '../setlog/js/io.js';
import { SEED_EXERCISES } from '../setlog/js/seed.js';
import { S } from '../setlog/js/store.js';

const folder = 'هفته اول 🏋️';
const bench = SEED_EXERCISES[0];
const carry = { id: 'c-private', category: 'weight_time', bodyPart: 'arms', name: 'Carry', notes: 'Private pinned note' };
const catalog = new Map([[bench.id, bench], [carry.id, carry]]);
const plan = {
  id: 'private-id', folder, name: 'Push', lastUsedAt: 71, notes: 'Target 8',
  exercises: [
    { exerciseId: bench.id, supersetId: 'source', sets: [{ type: 'warmup', w: 45.25, r: 8, completedAt: 123 }] },
    { exerciseId: carry.id, supersetId: 'source', notes: 'Slow', restSec: 0, focus: 'reps',
      sets: [{ type: 'normal', w: 12.125, t: 40, rpe: 8.5 }] },
  ],
};
const link = async templates => '#folder=' + await encodeFolder(folder, templates, catalog);

test('one link carries only this folder’s live plans and planned values', async () => {
  const hash = await link([plan, { ...plan, name: 'Pull' },
    { ...plan, name: 'Private archive', archived: true }, { ...plan, folder: 'Private folder' },
    { ...plan, name: 'Private example', example: true }]);
  assert.ok(isShareHash(hash));
  assert.ok(isShareHash('#template=abc'));
  assert.equal(isShareHash('#settings'), false);
  const raw = inflateSync(Buffer.from(hash.slice('#folder=z'.length), 'base64url')).toString();
  assert.doesNotMatch(raw, /private|lastUsedAt|completedAt|source/i);
  assert.equal(parseSharedTemplate(hash), null);
  S.exercises = new Map([[bench.id, bench], ['other', { ...carry, id: 'other', category: 'reps' }]]);
  S.templates = [{ folder }];
  S.meta.folders = [folder + ' (2)'];
  const before = structuredClone(S);
  const preview = await parseSharedFolder('Open https://example.test/' + hash + ' now');
  assert.deepEqual(S, before);
  assert.equal(preview.name, folder + ' (3)');
  assert.deepEqual(preview.templates.map(t => t.name), ['Push', 'Pull']);
  assert.equal(preview.newExercises.length, 1);
  assert.equal(preview.newExercises[0].category, 'weight_time');
  assert.equal(preview.newExercises[0].notes, '');
  for (const t of preview.templates) {
    const [a, b] = t.exercises;
    assert.equal(t.notes, 'Target 8');
    assert.equal(a.exerciseId, bench.id);
    assert.equal(a.supersetId, b.supersetId);
    assert.equal(b.exerciseId, preview.newExercises[0].id);
    assert.equal(b.restSec, 0);
    assert.equal(b.focus, 'reps');
    assert.equal(b.notes, 'Slow');
    assert.deepEqual(b.sets, plan.exercises[1].sets);
  }
});

test('reuse matching custom definitions and keep long notes, repeated cards and sets intact', async () => {
  S.exercises = new Map([['match', { ...carry, id: 'match', name: ' CARRY ' }]]);
  const entry = { ...plan.exercises[1], sets: Array(31).fill({ type: 'failure', t: 60 }) };
  const t = { ...plan, notes: 'n'.repeat(1200), exercises: Array(41).fill(entry) };
  const preview = await parseSharedFolder(await link([t]));
  assert.deepEqual(preview.newExercises, []);
  const [saved] = preview.templates;
  assert.equal(saved.notes, t.notes);
  assert.equal(saved.exercises.length, 41);
  assert.equal(saved.exercises[40].exerciseId, 'match');
  assert.deepEqual(saved.exercises[40].sets, entry.sets);
});

test('empty, truncated, invalid and oversized shares never yield a partial preview', async () => {
  assert.equal(await encodeFolder(folder, [], catalog), null);
  assert.equal(await encodeFolder(folder, [plan], new Map()), null);
  const hash = await link([plan]);
  const data = JSON.parse(inflateSync(Buffer.from(hash.slice('#folder=z'.length), 'base64url')));
  const plain = value => '#folder=j' + Buffer.from(JSON.stringify(value)).toString('base64url');
  assert.equal((await parseSharedFolder(plain(data))).templates.length, 1);
  for (const bad of [null, { ...data.items[0], e: [] }, { ...data.items[0], e: [...data.items[0].e, null] },
    { v: 1, n: 'Bad', e: [{ n: 'Press', c: 'barbell', s: [['n', 'bad']] }] }]) {
    assert.equal(await parseSharedFolder(plain({ ...data, items: [...data.items, bad] })), null);
  }
  const huge = deflateSync(JSON.stringify({ ...data, pad: 'a'.repeat(1024 * 1024) }));
  for (const value of ['#folder=z!!!', hash.slice(0, -8), plain({ ...data, v: 2 }),
    plain({ ...data, items: Array(201).fill(data.items[0]) }), '#folder=z' + huge.toString('base64url')]) {
    assert.equal(await parseSharedFolder(value), null);
  }
});

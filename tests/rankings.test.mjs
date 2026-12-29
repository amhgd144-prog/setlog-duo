import test from 'node:test';
import assert from 'node:assert/strict';
import { BODY_PART_LABEL, CATEGORY_LABEL, SEED_EXERCISES, SEED_VERSION, missingSeeds } from '../setlog/js/core/seed.js';
import { groups, mapping, totals } from '../setlog/js/core/muscles.js';
import { ratings } from '../setlog/js/core/ratings.js';
import { tiers, rankingsFor } from '../setlog/js/core/rankings.js';
import { makeBackup, parseBackup } from '../setlog/js/core/backup.js';

const catalog = new Map(SEED_EXERCISES.map(ex => [ex.id, ex]));

test('matrix covers all muscle groups and only reviewed pairs on visible built-ins', () => {
  assert.equal(SEED_VERSION, 4);
  assert.equal(catalog.size, 310);
  assert.equal(new Set(SEED_EXERCISES.map(e => e.name)).size, 310);
  assert.equal(Object.keys(ratings).length, 278);
  const counts = { S: 0, A: 0, B: 0, C: 0 };
  for (const [id, { setup, muscles }] of Object.entries(ratings)) {
    assert.ok(catalog.has(id), id);
    assert.ok(setup && Object.keys(muscles).length);
    for (const [k, [tier, confidence, why]] of Object.entries(muscles)) {
      assert.ok(groups[k] && tiers[tier] && why, id + ' ' + k);
      assert.ok(['High', 'Moderate', 'Low', 'Very low'].includes(confidence));
      counts[tier]++;
    }
  }
  assert.deepEqual(counts, { S: 116, A: 162, B: 301, C: 214 });
  for (const k of Object.keys(groups)) {
    const ranked = rankingsFor(catalog, k);
    assert.ok(ranked.S.length, k);
    for (const [tier, rows] of Object.entries(ranked)) {
      for (const { ex } of rows) assert.equal(ratings[ex.id].muscles[k][0], tier);
      counts[tier] -= rows.length;
    }
  }
  assert.deepEqual(Object.values(counts), [0, 0, 0, 0]);
  assert.equal(catalog.has('x-heel-walk'), false);
  assert.ok(catalog.has('x-running') && !ratings['x-running']);
  assert.equal(rankingsFor(catalog, 'shin').C.length, 0);
});

test('the 100 new stable IDs have usable formats and an S, A or B rating somewhere', () => {
  const previous = SEED_EXERCISES.slice(0, 210);
  const added = missingSeeds(previous, SEED_EXERCISES);
  assert.equal(added.length, 100);
  assert.deepEqual(missingSeeds([...previous, ...added], SEED_EXERCISES), []);
  for (const ex of added) {
    assert.ok(CATEGORY_LABEL[ex.category] && BODY_PART_LABEL[ex.bodyPart], ex.name);
    assert.ok(Object.values(mapping(ex)).includes(0));
    assert.ok(Object.values(ratings[ex.id].muscles).some(([t]) => 'SAB'.includes(t)), ex.name);
  }
  assert.equal(catalog.get('x-weighted-dead-hang').category, 'weight_time');
  assert.equal(catalog.get('x-fingerboard-hang').category, 'duration');
  assert.equal(catalog.get('x-push-up-plus').category, 'reps');
  assert.equal(catalog.get('x-weighted-push-up-plus').category, 'weighted_bw');
  assert.deepEqual(mapping(catalog.get('x-weighted-push-up-plus')), {
    chest: 0, serratus: 0, front: 1, triceps: 1, cuff: 2, abs: 2,
  });
  assert.deepEqual(mapping(catalog.get('x-supported-cable-wrist-extension')), { ext: 0, grip: 2 });
  assert.deepEqual(mapping(catalog.get('x-reclined-leg-extension')), { quads: 0 });
});

test('grades vary by muscle, stay independent of overrides and never create training credit', () => {
  const id = 'x-hack-squat-machine';
  const edited = { ...catalog.get(id), name: 'My sled', muscles: {} };
  const custom = { id: 'c-other', name: 'Hack Squat (Machine)', muscles: { quads: 0 } };
  const hidden = { ...catalog.get('x-leg-extension-machine'), hidden: true };
  const library = new Map([custom, hidden, edited].map(e => [e.id,e]));
  const quad = rankingsFor(library, 'quads');
  assert.deepEqual(Object.values(quad).flat().map(row => row.ex.name), ['My sled']);
  assert.equal(quad.S[0].confidence, 'Low');
  assert.equal(rankingsFor(library,'glutes').A[0].ex.id, id);
  assert.equal(rankingsFor(library,'hams').C[0].ex.id, id);
  const work = [{ startedAt: Date.now(), exercises: [{ exerciseId: id, sets: [{ r: 10, w: 100 }] }] }];
  assert.equal(totals(work, library, 0).result.quads.weighted, 0);
  assert.equal(totals(work, catalog, 0).result.quads.weighted, 1);
  assert.equal(totals(work, catalog, 0).result.hams.weighted, 0);
});

test('a matching custom exercise survives old JSON without a duplicate or inherited rating', () => {
  const row = { id: 'c-mine', name: 'Bayesian Cable Curl', category: 'machine', muscles: {} };
  const data = parseBackup(makeBackup({ exercises: [row], workouts: [] }, '2.0.30'), SEED_EXERCISES).data;
  assert.equal(data.exercises.length, 310);
  assert.deepEqual(data.exercises.find(e => e.id === row.id), row);
  assert.ok(!data.exercises.some(e => e.id === 'x-bayesian-cable-curl'));
  const ranked = rankingsFor(new Map(data.exercises.map(e => [e.id, e])), 'biceps');
  assert.ok(!Object.values(ranked).flat().some(r => r.ex.name === row.name));
});

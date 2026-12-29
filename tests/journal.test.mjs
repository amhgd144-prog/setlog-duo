import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { chartDates } from '../setlog/js/core/progress.js';
import { templateOverview } from '../setlog/js/core/templates.js';

test('template summary counts actual planned sets, including repeats beyond the first three', () => {
  const catalog = new Map([['b', { name: 'Bench Press (Barbell)' }], ['c', { name: 'Curl (Left)' }]]);
  const entries = ['b', 'missing', 'c', 'b', 'c'].map((exerciseId, i) => ({ exerciseId, sets: Array(i + 1) }));
  assert.deepEqual(templateOverview(entries, catalog), {
    names: ['Bench Press', 'Curl (Left)', 'Bench Press'], more: 1, sets: 13,
  });
  assert.deepEqual(templateOverview([], catalog), { names: [], more: 0, sets: 0 });
});

test('calendar labels cross years, keep real endpoints and avoid crowded final labels', () => {
  const day = (month, d = 10) => +new Date(2026, month, d);
  assert.deepEqual(chartDates(day(6), day(11)), [6,7,8,9,10,11].map(m => day(m)));
  assert.deepEqual(chartDates(day(11), day(13)), [day(11),day(12),day(13)]);
  assert.deepEqual(chartDates(day(0,31), day(2,1)), [day(0,31),day(2,1)]);
  assert.deepEqual(chartDates(day(1), day(1)), [day(1)]);
  assert.deepEqual(chartDates(day(1), day(20)), [day(1),day(20)]);
});

test('Workout template grids keep a single flexible column at every breakpoint', () => {
  const css = ['app', 'journal'].map(name =>
    readFileSync(new URL('../setlog/css/' + name + '.css', import.meta.url), 'utf8')).join('\n');
  const columns = [...css.matchAll(/\.tpl-grid\s*\{[^}]*?grid-template-columns:\s*([^;}]+)/g)];
  assert.deepEqual(columns.map(match => match[1].replace(/\s/g, '')), ['minmax(0,1fr)']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { filterExercises, matchExercise, recentExercises, toggleSelection } from '../setlog/js/core/catalog.js';
import { filterByProfile } from '../setlog/js/core/duo.js';

const bench = { id: 'bench', name: 'Incline Bench Press (Dumbbell)', bodyPart: 'chest' };
const row = { id: 'row', name: 'Row (Dumbbell)', bodyPart: 'back' };
const dip = { id: 'dip', name: 'Chest Dip', bodyPart: 'chest' };
const hidden = { ...bench, id: 'old', name: 'Bench Press (Dumbbell)', hidden: true };
const list = [bench, row, dip, hidden];
const catalog = new Map(list.map(ex => [ex.id, ex]));

test('search combines aliases in any order and tolerates accents, punctuation and spaces', () => {
  assert.ok(matchExercise(bench, '  DB / bp  incl '));
  assert.ok(matchExercise({ name: 'Café Pull-Up' }, 'pullup cafe'));
  assert.ok(matchExercise({ name: 'T-Bar Row' }, 'tbar'));
  assert.equal(matchExercise(bench, 'bp kb'), false);
  assert.equal(matchExercise(bench, 'constructor'), false);
});

test('equipment shortcuts match full equipment names and standalone abbreviations only', () => {
  for (const [key, equipment, unrelated] of [
    ['bb', 'Barbell', 'Dumbbell Press'],
    ['db', 'Dumbbell', 'Sandbag Carry'],
    ['kb', 'Kettlebell', 'Triceps Kickback'],
  ]) {
    assert.ok(matchExercise({ name: 'Press (' + equipment + ')' }, key));
    assert.ok(matchExercise({ name: key.toUpperCase() + ' Press' }, key + ' press'));
    assert.equal(matchExercise({ name: unrelated }, key), false);
  }
  assert.equal(matchExercise(bench, 'bp bb'), false);
});

test('body part, search and visibility intersect without changing the exercise list', () => {
  const before = structuredClone(list);
  assert.deepEqual(filterExercises(list, '', 'all'), [bench, row, dip]);
  assert.deepEqual(filterExercises(list, 'db', 'chest'), [bench]);
  assert.deepEqual(filterExercises(list, 'db', 'chest', true), [bench, hidden]);
  assert.deepEqual(filterExercises(list, 'bp', 'back', true), []);
  assert.deepEqual(filterExercises(list, '', 'all', true), before);
  assert.deepEqual(list, before);
});

test('recent shortcuts keep profile order, ignore missing and hidden IDs, and count distinct exercises', () => {
  const workout = (profileId, ...ids) => ({ profileId, exercises: ids.map(exerciseId => ({ exerciseId })) });
  const history = [
    workout('p2', 'missing', 'old', 'dip', 'dip'),
    workout('p1', 'bench', 'row'),
    workout('p2', 'dip', 'row', 'bench'),
  ];
  const before = structuredClone(history);
  assert.deepEqual(recentExercises(filterByProfile(history, 'p2'), catalog, 2), [dip, row]);
  assert.deepEqual(recentExercises(filterByProfile(history, 'p1'), catalog), [bench, row]);
  assert.deepEqual(recentExercises(filterByProfile(history, 'p2'), catalog), [dip, row, bench]);
  assert.deepEqual(recentExercises([], catalog), []);
  assert.deepEqual(recentExercises(history, catalog, 0), []);
  assert.deepEqual(history, before);
});

test('Recent and alphabetical rows toggle one ordered selection by ID, with reselection at the end', () => {
  const selected = Object.freeze(['row', 'bench', 'dip']);
  const remaining = toggleSelection(selected, 'bench');
  assert.deepEqual(remaining, ['row', 'dip']);
  assert.deepEqual(toggleSelection(remaining, 'bench'), ['row', 'dip', 'bench']);
  assert.deepEqual(remaining, ['row', 'dip']);
  assert.deepEqual(toggleSelection(['bench'], 'bench'), []);
});

test('picker and library use the correct logging subtitle for every supported category', async () => {
  const { exerciseSubtitle, CATEGORY_LABEL } = await import('../setlog/js/pickers.js');
  const expected = {
    barbell: 'Weight × reps', dumbbell: 'Weight × reps', machine: 'Weight × reps',
    weighted_bw: 'Added weight × reps', assisted_bw: 'Assistance × reps',
    reps: 'Reps', duration: 'Time', weight_time: 'Weight + time', cardio: 'Distance + time',
  };
  for (const category of Object.keys(CATEGORY_LABEL)) {
    assert.ok(expected[category], category);
    assert.equal(exerciseSubtitle({ category, bodyPart: 'chest' }), 'Chest · ' + expected[category]);
  }
});

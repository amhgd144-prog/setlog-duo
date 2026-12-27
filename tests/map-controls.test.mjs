import { visibleMuscles, muscleRegions, groups } from '../setlog/js/core/muscles.js';
import { figures } from '../setlog/js/anatomy-paths.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mapControls, zoomAt } from '../setlog/js/map-controls.js';

test('map zoom keeps the focal point, clamps panning and resets to fit', () => {
  const fit = { z: 1, x: 0, y: 0 };
  const enlarged = zoomAt(fit, 2, .25, -.25);
  assert.deepEqual(enlarged, { z: 2, x: -.25, y: .25 });
  assert.deepEqual(zoomAt(enlarged, 0), fit);
  assert.deepEqual(zoomAt({ ...fit, x: 10, y: -10 }, 5), { z: 4, x: 1.5, y: -1.5 });
});

test('hold and slide consumes release, a subsequent tap works and a swipe stays scrollable', async () => {
  const frame = new EventTarget();
  const label = { style: {}, offsetWidth: 45, offsetHeight: 22 };
  const svg = { contains: () => true };
  frame.querySelector = (s) => s === 'svg' ? svg : label;
  frame.getBoundingClientRect = () => ({ top: 0, left: 0, width: 300, bottom: 400 });
  frame.ownerDocument = {
    documentElement: { clientHeight: 350 },
    elementFromPoint(x) {
      return { closest: () => ({
        dataset: { muscle: x < 100 ? 'chest' : 'lats' },
        classList: { add() {}, remove() {} },
      }) };
    },
  };
  let highlight;
  const controls = mapControls(frame, { chest: 'Chest', lats: 'Lats' }, () => {}, key => { highlight = key; });
  const hover = y => frame.dispatchEvent(Object.assign(new Event('pointermove'), {
    pointerType: 'mouse', clientX: 50, clientY: y,
  }));
  hover(10);
  assert.equal(label.style.top, '320px');
  assert.equal(highlight, 'chest');
  hover(300);
  assert.equal(label.style.top, '8px');
  frame.dispatchEvent(new Event('pointerleave'));
  assert.equal(highlight, null);
  const send = (type, x) => frame.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    touches: x == null ? [] : [{ clientX: x, clientY: 160 }],
  }));
  send('touchstart', 50);
  await new Promise(resolve => setTimeout(resolve, 420));
  assert.equal(label.textContent, 'Chest');
  assert.equal(send('touchmove', 170), false);
  assert.equal(label.textContent, 'Lats');
  assert.equal(highlight, 'lats');
  assert.equal(send('touchend'), false);
  assert.equal(label.hidden, true);
  send('touchstart', 50);
  assert.equal(send('touchend'), true);
  send('touchstart', 50);
  assert.equal(send('touchmove', 140), true);
  send('touchcancel');
  controls.dispose();
});

test('muscle browser lists each visible region once and covers the catalog', () => {
  const all = new Set();
  for (const figure of Object.values(figures)) {
    const keys = visibleMuscles(figure.parts);
    assert.deepEqual(new Set(keys), new Set(figure.parts.map(([key]) => key).filter(Boolean)));
    assert.equal(keys.length, new Set(keys).size);
    keys.forEach(key => all.add(key));
  }
  assert.deepEqual(all, new Set(Object.keys(groups)));
  assert.deepEqual(visibleMuscles([['chest'], ['chest'], [null]]), ['chest']);
});

test('region picker covers the visible view exactly once in compact groups', () => {
  for (const { parts } of Object.values(figures)) {
    const regions = muscleRegions(parts);
    assert.deepEqual(regions.map(r => r.label), ['Torso', 'Shoulders', 'Arms', 'Legs']);
    const keys = regions.flatMap(r => r.keys);
    assert.deepEqual(keys.sort(), visibleMuscles(parts).sort());
    assert.ok(regions.every(r => r.keys.length <= 7));
  }
});

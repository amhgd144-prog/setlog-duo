import { visibleMuscles, muscleRegions, groups } from '../setlog/js/core/muscles.js';
import { figures } from '../setlog/js/anatomy-paths.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mapControls, zoomAt, lensBounds } from '../setlog/js/map-controls.js';

test('map zoom keeps the focal point, clamps panning and resets to fit', () => {
  const fit = { z: 1, x: 0, y: 0 };
  const enlarged = zoomAt(fit, 2, .25, -.25);
  assert.deepEqual(enlarged, { z: 2, x: -.25, y: .25 });
  assert.deepEqual(zoomAt(enlarged, 0), fit);
  assert.deepEqual(zoomAt({ ...fit, x: 10, y: -10 }, 5), { z: 4, x: 1.5, y: -1.5 });
});

test('hold and slide consumes release, a subsequent tap works and a swipe stays scrollable', async () => {
  const frame = new EventTarget();
  const classes = new Set();
  frame.classList = { add: c => classes.add(c), remove: c => classes.delete(c) };
  const positions = [];
  const movePointer = (clientX, isPrimary = true) => frame.dispatchEvent(Object.assign(new Event('pointermove'), {
    pointerType: 'touch', isPrimary, clientX, clientY: 160,
  }));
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
  const previews = [];
  let highlight, magnified;
  const controls = mapControls(frame, { chest: 'Chest', lats: 'Lats' }, () => {}, key => { highlight = key; }, key => previews.push(key), () => ({
    update(point, key) { positions.push(point.clientX); magnified = key; },
    remove() { magnified = null; },
  }));
  const hover = y => frame.dispatchEvent(Object.assign(new Event('pointermove'), {
    pointerType: 'mouse', clientX: 50, clientY: y,
  }));
  hover(10);
  assert.equal(label.style.top, '320px');
  assert.equal(highlight, 'chest');
  hover(300);
  assert.equal(label.style.top, '8px');
  const pointer = (type, pointerType) => frame.dispatchEvent(Object.assign(new Event(type), { pointerType }));
  pointer('pointerleave', 'mouse');
  assert.equal(highlight, null);
  const send = (type, x) => frame.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    touches: x == null ? [] : [{ clientX: x, clientY: 160 }],
  }));
  send('touchstart', 50);
  await new Promise(resolve => setTimeout(resolve, 270));
  assert.equal(magnified, 'chest');
  assert.ok(classes.has('inspecting'));
  movePointer(51);
  movePointer(130, false);
  assert.deepEqual(positions, [50, 51]);
  assert.equal(send('touchmove', 51), false);
  assert.deepEqual(positions, [50, 51]);
  movePointer(101);
  assert.equal(magnified, 'lats');
  assert.equal(send('touchmove', 170), false);
  assert.equal(magnified, 'lats');
  assert.equal(highlight, 'lats');
  // Chromium releases implicit touch capture before delivering touchend.
  pointer('pointerup', 'touch');
  pointer('pointerleave', 'touch');
  assert.equal(magnified, 'lats');
  assert.equal(highlight, 'lats');
  assert.deepEqual(previews, []);
  assert.equal(send('touchend'), false);
  assert.deepEqual(previews, ['lats']);
  assert.equal(magnified, null);
  assert.ok(!classes.has('inspecting'));
  movePointer(52);
  assert.equal(magnified, null);
  assert.equal(label.hidden, true);
  send('touchstart', 50);
  assert.equal(send('touchend'), true);
  send('touchstart', 50);
  assert.equal(send('touchmove', 140), true);
  send('touchcancel');
  assert.ok(!classes.has('inspecting'));
  assert.deepEqual(previews, ['lats']);
  send('touchstart', 50);
  await new Promise(resolve => setTimeout(resolve, 410));
  send('touchcancel');
  assert.deepEqual(previews, ['lats']);
  send('touchstart', 50);
  await new Promise(resolve => setTimeout(resolve, 410));
  frame.ownerDocument.elementFromPoint = () => null;
  send('touchmove', 200);
  send('touchend');
  assert.deepEqual(previews, ['lats', null]);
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

test('touch lens prefers open sides, stays stable and fits the visible viewport', () => {
  const view = { width: 360, height: 710, offsetLeft: 0, offsetTop: 0 };
  const at = (clientX, clientY, prev) => lensBounds({ clientX, clientY }, view, prev).edge;
  assert.equal(at(45, 50), 'right');
  assert.equal(at(315, 50), 'left');
  assert.equal(at(180, 40), 'below');
  assert.equal(at(180, 670), 'above');
  const lens = lensBounds({ clientX: 87, clientY: 420 }, view);
  assert.deepEqual([lens.width, lens.height], [216, 182]);
  assert.equal(lens.edge, 'above');
  assert.equal(at(87, 420, 'right'), 'right');
  assert.equal(at(150, 420, 'right'), 'above');
  for (const [width, height] of [[320, 568], [360, 710], [412, 710], [710, 360]]) {
    const viewport = { width, height, offsetLeft: 10, offsetTop: 20 };
    for (let x = 10; x <= width + 10; x += 10) {
      for (let y = 20; y <= height + 20; y += 10) {
        const r = lensBounds({ clientX: x, clientY: y }, viewport);
        assert.ok(r.left >= 18 && r.top >= 28);
        assert.ok(r.left + r.width <= width + 2 && r.top + r.height <= height + 12);
        assert.ok(Math.max(r.left - x, x - r.left - r.width, r.top - y, y - r.top - r.height) >= 44);
      }
    }
  }
});

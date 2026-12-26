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
  frame.getBoundingClientRect = () => ({ top: 0, left: 0, width: 300 });
  frame.ownerDocument = {
    elementFromPoint(x) {
      return { closest: () => ({
        dataset: { muscle: x < 100 ? 'chest' : 'lats' },
        classList: { add() {}, remove() {} },
      }) };
    },
  };
  const controls = mapControls(frame, { chest: 'Chest', lats: 'Lats' });
  const send = (type, x) => frame.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    touches: x == null ? [] : [{ clientX: x, clientY: 160 }],
  }));
  send('touchstart', 50);
  await new Promise(resolve => setTimeout(resolve, 420));
  assert.equal(label.textContent, 'Chest');
  assert.equal(send('touchmove', 170), false);
  assert.equal(label.textContent, 'Lats');
  assert.equal(send('touchend'), false);
  assert.equal(label.hidden, true);
  send('touchstart', 50);
  assert.equal(send('touchend'), true);
  send('touchstart', 50);
  assert.equal(send('touchmove', 140), true);
  send('touchcancel');
  controls.dispose();
});

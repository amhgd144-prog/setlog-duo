// Translations are fractions of the viewport, so rotation preserves the focus.
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
export function zoomAt(previous, scale, x = 0, y = 0) {
  const z = Math.max(1, Math.min(4, scale));
  if (z === 1) return { z, x: 0, y: 0 };
  const limit = (z - 1) / 2;
  return {
    z,
    x: clamp(x + (previous.x - x) * z / previous.z, limit),
    y: clamp(y + (previous.y - y) * z / previous.z, limit),
  };
}

const distance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

// A tap belongs to the app. Inspection, pinch and drag consume the gesture.
export function mapControls(frame, names, onZoom, onIdentify = () => {}) {
  const svg = frame.querySelector('svg');
  const label = frame.querySelector('.map-label');
  const controller = new AbortController();
  const listen = (type, fn, passive = true) =>
    frame.addEventListener(type, fn, { passive, signal: controller.signal });
  let camera = { z: 1, x: 0, y: 0 };
  let start, pinch, timer, active;
  let mode = 'idle';
  let suppress = false;

  function hide() {
    label.hidden = true;
    if (active) onIdentify(null);
    active = null;
  }
  function identify({ clientX, clientY }) {
    const path = frame.ownerDocument.elementFromPoint(clientX, clientY)?.closest('[data-muscle]');
    if (!path || !svg.contains(path)) return hide();
    if (active !== path) {
      hide();
      active = path;
      onIdentify(path.dataset.muscle);
      label.textContent = names[path.dataset.muscle];
      label.hidden = false;
    }
    const rect = frame.getBoundingClientRect();
    // Anchor at the opposite edge of the visible figure, outside the SVG transform.
    const top = Math.max(0, rect.top);
    const bottom = Math.min(rect.bottom, frame.ownerDocument.documentElement.clientHeight);
    const y = clientY < (top + bottom) / 2 ? bottom - label.offsetHeight - 8 : top + 8;
    label.style.top = Math.max(0, y - rect.top) + 'px';
  }
  function draw(next) {
    hide();
    if (camera.z !== next.z) onZoom(next.z);
    camera = next;
    svg.style.transform = `translate(${next.x * 100}%, ${next.y * 100}%) scale(${next.z})`;
    frame.classList.toggle('zoomed', next.z > 1);
  }
  function begin(point) {
    suppress = false;
    start = point;
    mode = 'pending';
  }
  function move(point) {
    if (mode === 'pending' && distance(start, point) > 8) {
      clearTimeout(timer);
      suppress = true;
      mode = camera.z > 1 ? 'drag' : 'scroll';
      hide();
    }
    if (mode === 'drag') {
      const x = camera.x + (point.clientX - start.clientX) / frame.clientWidth;
      const y = camera.y + (point.clientY - start.clientY) / frame.clientHeight;
      draw(zoomAt({ ...camera, x, y }, camera.z));
      start = point;
    }
  }
  function end() {
    clearTimeout(timer);
    hide();
    mode = 'idle';
  }

  listen('touchstart', (e) => {
    end();
    const [a, b] = e.touches;
    if (b) {
      suppress = true;
      mode = 'pinch';
      const rect = frame.getBoundingClientRect();
      pinch = {
        camera, span: distance(a, b) || 1,
        x: ((a.clientX + b.clientX) / 2 - rect.left) / rect.width - 0.5,
        y: ((a.clientY + b.clientY) / 2 - rect.top) / rect.height - 0.5,
      };
      return;
    }
    begin(a);
    timer = setTimeout(() => {
      mode = 'inspect';
      suppress = true;
      identify(a);
    }, 380);
  });
  listen('touchmove', (e) => {
    const [a, b] = e.touches;
    if (mode === 'pinch' && b) {
      draw(zoomAt(pinch.camera, pinch.camera.z * distance(a, b) / pinch.span, pinch.x, pinch.y));
    } else if (mode === 'inspect') identify(a);
    else move(a);
    if (e.cancelable && ['pinch', 'inspect', 'drag'].includes(mode)) e.preventDefault();
  }, false);
  listen('touchend', (e) => {
    if (suppress && e.cancelable) e.preventDefault();
    if (!e.touches.length) end();
  }, false);
  listen('touchcancel', end);
  listen('contextmenu', (e) => e.preventDefault(), false);

  listen('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    begin(e);
    if (camera.z > 1) e.target.setPointerCapture(e.pointerId);
  });
  listen('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!e.buttons) identify(e);
    else move(e);
  });
  listen('pointerleave', hide);
  listen('pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
  frame.addEventListener('click', (e) => {
    if (suppress && e.detail) e.stopPropagation();
  }, { capture: true, signal: controller.signal });

  return {
    zoom: (z) => draw(zoomAt(camera, z)),
    dispose() { end(); controller.abort(); },
  };
}

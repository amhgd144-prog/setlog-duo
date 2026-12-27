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

// Client coordinates and fixed positioning share the layout viewport origin.
export function lensBounds({ clientX: x, clientY: y }, viewport, previous) {
  const left = viewport.offsetLeft + 8, top = viewport.offsetTop + 8;
  const right = left + viewport.width - 16, bottom = top + viewport.height - 16;
  const width = Math.min(216, right - left);
  const height = Math.min(182, bottom - top);
  const space = { left: x - left - width, right: right - x - width,
    above: y - top - height, below: bottom - y - height };
  // Allow 12px of drift before switching to avoid flicker at the boundary.
  const side = space.left > space.right ? 'left' : 'right';
  const vertical = space.above >= 56 || space.above > space.below ? 'above' : 'below';
  const edge = space[previous] >= 44 ? previous
    : space[side] >= 56 || space[side] > space[vertical] ? side : vertical;
  const px = edge === 'left' ? x - width - 56 : edge === 'right' ? x + 56 : x - width / 2;
  const py = edge === 'above' ? y - height - 56 : edge === 'below' ? y + 56 : y - height / 2;
  return {
    edge, width, height,
    left: Math.max(left, Math.min(right - width, px)),
    top: Math.max(top, Math.min(bottom - height, py)),
  };
}

function createLens(svg) {
  const doc = svg.ownerDocument;
  const el = doc.createElement('div');
  el.className = 'map-lens';
  el.setAttribute('aria-hidden', 'true');
  const pane = doc.createElement('div');
  const title = doc.createElement('strong');
  const copy = svg.cloneNode(true);
  copy.style.transform = 'none';
  pane.append(copy);
  el.append(pane, title);
  doc.body.append(el);
  const paths = copy.querySelectorAll('[data-muscle]');
  let last, placement;
  return {
    remove: () => el.remove(),
    update(point, key, name) {
      const viewport = doc.defaultView.visualViewport || {
        offsetLeft: 0, offsetTop: 0, width: doc.documentElement.clientWidth, height: doc.documentElement.clientHeight,
      };
      const { edge, ...bounds } = lensBounds(point, viewport, placement);
      placement = edge;
      for (const [prop, n] of Object.entries(bounds)) el.style[prop] = n + 'px';
      if (last !== key) {
        last = key;
        title.textContent = name || 'Slide to a muscle';
        for (const path of paths) path.classList.toggle('identified', path.dataset.muscle === key);
      }
      // Reuse the live SVG projection so pinch zoom, pan and either figure stay aligned.
      const matrix = svg.getScreenCTM();
      if (!matrix) return;
      const center = new DOMPoint(point.clientX, point.clientY).matrixTransform(matrix.inverse());
      const scale = 2.5 * matrix.a;
      const w = pane.clientWidth / scale, h = pane.clientHeight / scale;
      copy.setAttribute('viewBox', [center.x - w / 2, center.y - h / 2, w, h].join(' '));
    },
  };
}

// A tap belongs to the app. Inspection, pinch and drag consume the gesture.
export function mapControls(frame, names, onZoom, onIdentify = () => {}, onRelease, makeLens = createLens) {
  const svg = frame.querySelector('svg');
  const label = frame.querySelector('.map-label');
  const controller = new AbortController();
  const listen = (type, fn, passive = true) =>
    frame.addEventListener(type, fn, { passive, signal: controller.signal });
  let camera = { z: 1, x: 0, y: 0 };
  let start, pinch, timer, active, lens, lastPoint;
  let mode = 'idle';
  let suppress = false;

  function hide() {
    if (lens) frame.classList.remove('inspecting');
    lastPoint = null;
    lens?.remove();
    lens = null;
    label.hidden = true;
    if (active) onIdentify(null);
    active = null;
  }
  function identify(point) {
    const { clientX, clientY } = point;
    // A single physical move may deliver both pointermove and touchmove.
    if (mode === 'inspect') {
      if (lastPoint?.clientX === clientX && lastPoint.clientY === clientY) return;
      lastPoint = point;
    }
    const path = frame.ownerDocument.elementFromPoint(clientX, clientY)?.closest('[data-muscle]');
    const key = path && svg.contains(path) ? path.dataset.muscle : null;
    if (key !== active) {
      active = key;
      onIdentify(key);
      label.textContent = names[key] || '';
    }
    if (mode === 'inspect') {
      lens ??= makeLens(svg);
      lens.update(point, key, names[key]);
      return;
    }
    label.hidden = !key;
    if (!key) return;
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
      frame.classList.add('inspecting');
      suppress = true;
      identify(a);
    }, 200);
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
    if (!e.touches.length) {
      // Keep the last target shown in the lens. Finger lift can jitter.
      if (mode === 'inspect') onRelease(active);
      end();
    }
  }, false);
  listen('touchcancel', end);
  listen('contextmenu', (e) => e.preventDefault(), false);

  listen('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    begin(e);
    if (camera.z > 1) e.target.setPointerCapture(e.pointerId);
  });
  listen('pointermove', (e) => {
    // Touch pointer events report small motions before native touchmove starts.
    // Keep touchmove as a fallback and leave scroll, drag and pinch to it.
    if (mode === 'inspect') {
      if (e.pointerType === 'touch' && e.isPrimary) identify(e);
      return;
    }
    if (e.pointerType !== 'mouse') return;
    if (!e.buttons) identify(e);
    else move(e);
  });
  // Touch pointerleave precedes touchend. Only touchend or touchcancel
  // should dismiss the lens and clear its pending release target.
  listen('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
  listen('pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
  frame.addEventListener('click', (e) => {
    if (suppress && e.detail) e.stopPropagation();
  }, { capture: true, signal: controller.signal });

  return {
    zoom: (z) => draw(zoomAt(camera, z)),
    dispose() { end(); controller.abort(); },
  };
}

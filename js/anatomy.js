import { html, useState, useRef, useLayoutEffect } from './lib.js';
import { mapControls } from './map-controls.js';
import { Seg } from './ui.js';
import { groups, visibleMuscles } from './core/muscles.js';
import { figures } from './anatomy-paths.js';

const views = ['Both', 'Front', 'Back'].map((value) => ({ value, label: value }));

function Figure({ view, x, color, select, highlight }) {
  const { head, parts } = figures[view];
  return html`<g transform=${'translate(' + x + ' 0)'} data-view=${view.toLowerCase()}>
    ${[1, -1].map((side) => html`
      <g transform=${'scale(' + side + ' 1)'}>
        ${parts.map(([key, d, detail]) => key
          ? html`<path class=${highlight === key ? "identified" : undefined} d=${d} data-muscle=${key} aria-label=${groups[key]} fill=${color(key)} onClick=${() => select(key)} />`
          : html`<path d=${d} stroke=${detail ? 'var(--surface)' : 'none'} pointer-events="none" />`
        )}
      </g>
    `)}
    <path d=${head} stroke=${view === 'Front' ? 'var(--surface)' : 'none'} pointer-events="none" />
  </g>`;
}

function MapView({ view, color, select, browse }) {
  const frame = useRef(null);
  const controls = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [hover, identify] = useState(null);
  const [preview, pin] = useState(null);
  const highlight = hover || preview;
  const showList = browse && view !== 'Both';
  function previewMuscle(key) {
    if (key === preview) return pin(null);
    controls.current.zoom(1);
    pin(key);
    frame.current.scrollIntoView({ block: 'nearest' });
  }
  useLayoutEffect(() => {
    controls.current = mapControls(frame.current, groups, setZoom, identify);
    return () => controls.current.dispose();
  }, []);
  const both = view === 'Both';
  const visible = both ? ['Front', 'Back'] : [view];
  return html`<div>
    <div class="map-tools">
      <small>${zoom > 1 ? 'Drag to pan' : html`<span class="map-touch">Hold and slide to identify</span><span class="map-hover">Hover to identify</span>`}</small>
      <button aria-label="Zoom out" disabled=${zoom <= 1} onClick=${() => controls.current.zoom(zoom - .5)}>−</button>
      <button aria-label="Reset zoom" disabled=${zoom === 1} onClick=${() => controls.current.zoom(1)}>${Math.round(zoom * 100)}%</button>
      <button aria-label="Zoom in" disabled=${zoom >= 4} onClick=${() => controls.current.zoom(zoom + .5)}>+</button>
    </div>
    <div class=${showList ? "map-stage browsing" : "map-stage"}>
    <div ref=${frame} class=${both ? 'map-frame' : 'map-frame single'}>
    <svg viewBox=${both ? '0 0 1120 1254' : '0 0 560 1254'}
      aria-label=${(both ? 'Front and back' : view) + ' muscle map'}
      fill="var(--map-body)" stroke="var(--surface)" stroke-linejoin="round" stroke-width="4">
      ${visible.map((name, index) => html`
        <${Figure} key=${name} view=${name} highlight=${highlight} x=${280 + index * 560} color=${color} select=${select} />
      `)}
    </svg>
    <span class="map-label" role="status" hidden></span>
    </div>
    </div>
    ${showList && html`<div class="muscle-browser">
      <div class="browse-title">
        <strong>${preview ? groups[preview] : view + ' muscles'}</strong>
        ${preview ? html`<button onClick=${() => pin(null)}>Clear</button>` : html`<small>Tap a name to highlight</small>`}
      </div>
      <div class="browse-list" role="group" aria-label=${view + ' muscles'}>
        ${visibleMuscles(figures[view].parts).map(key => html`
          <div key=${key} class="browse-row">
            <button aria-pressed=${preview === key} onClick=${() => previewMuscle(key)}>
              <i style=${{ background: color(key) }}></i>${groups[key]}
            </button>
            <button aria-label=${'Details for ' + groups[key]} onClick=${() => select(key)}>Details ›</button>
          </div>`)}
      </div>
    </div>`}
  </div>`;
}

export function Body({ color, select, browse = false }) {
  const [view, setView] = useState('Both');
  return html`<div class="anatomy">
    <${Seg} options=${views} value=${view} onChange=${setView} />
    <${MapView} browse=${browse} key=${view} view=${view} color=${color} select=${select} />
  </div>`;
}

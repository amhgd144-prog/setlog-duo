import { html, useState, useRef, useLayoutEffect } from './lib.js';
import { mapControls } from './map-controls.js';
import { Seg, useBackDismiss } from './ui.js';
import { groups, muscleRegions, heatLevel } from './core/muscles.js';
import { figures } from './anatomy-paths.js';

const views = ['Both', 'Front', 'Back'].map((value) => ({ value, label: value }));

export const palette = ['rest', 'heat1', 'heat2', 'heat3', 'heat4', 'heat5'].map(name => 'var(--map-' + name + ')');

// Reuse the map artwork without mounting any gesture handlers inside a template button.
export function TemplateMap({ values }) {
  const max = Math.max(...Object.values(values));
  const color = key => palette[heatLevel(values[key], max)];
  const names = Object.keys(values).filter(k => values[k] > 0).sort((a, b) => values[b] - values[a]);
  return html`<svg class="tpl-map" viewBox="0 0 1120 1254" role="img"
    aria-label=${names.length ? 'Planned engagement, highest first: ' + names.map(k => groups[k]).join(', ') : 'No mapped working sets'}
    fill="var(--map-body)" stroke="var(--surface)" stroke-linejoin="round" stroke-width="6">
    <${Figure} view="Front" x=${280} color=${color} />
    <${Figure} view="Back" x=${840} color=${color} />
  </svg>`;
}

function Figure({ view, x, color, select, highlight }) {
  const { head, parts } = figures[view];
  return html`<g transform=${'translate(' + x + ' 0)'} data-view=${view.toLowerCase()}>
    ${[1, -1].map((side) => html`
      <g transform=${'scale(' + side + ' 1)'}>
        ${parts.map(([key, d, detail]) => key
          ? html`<path class=${highlight === key ? "identified" : undefined} d=${d} data-muscle=${key} aria-label=${groups[key]} fill=${color(key)} onClick=${select && (() => select(key))} />`
          : html`<path d=${d} stroke=${detail ? 'var(--surface)' : 'none'} pointer-events="none" />`
        )}
      </g>
    `)}
    <path d=${head} stroke=${view === 'Front' ? 'var(--surface)' : 'none'} pointer-events="none" />
  </g>`;
}

// A screen shares one pending choice across the figure, grid and text list.
export function useMuscleChoice(commit, action, count) {
  const [pending, setPending] = useState(null);
  const key = pending?.key;
  const clear = () => setPending(null);
  useBackDismiss(!!key, clear);
  const offer = (id, source = 'map') => setPending(id ? { key: id, source } : null);
  function bar(source, row, value) {
    if (!key || pending.source !== source || (row && row !== key)) return null;
    const total = value ?? count?.(key);
    return html`<div class=${count ? 'muscle-confirm' : 'muscle-confirm assignment'} aria-live="polite">
      <div><strong>${groups[key]}</strong>
        ${count && html`<small>${total} ${total === 1 ? 'set' : 'sets'}</small>`}
      </div>
      <button type="button" class="muscle-cancel" onClick=${clear}>Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" onClick=${() => {
        clear();
        commit(key);
      }}>${action(key)}</button>
    </div>`;
  }
  return { key, offer, clear, bar };
}

function MapView({ view, color, choice, browse }) {
  const frame = useRef(null);
  const controls = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [hover, identify] = useState(null);
  const { key: preview, offer, clear, bar } = choice;
  const highlight = hover || preview;
  const showList = browse && view !== 'Both';
  const [region, setRegion] = useState(0);
  const sections = showList ? muscleRegions(figures[view].parts) : [];
  function previewMuscle(key) {
    if (key === preview) return clear();
    controls.current.zoom(1);
    offer(key, 'grid');
  }
  useLayoutEffect(() => {
    controls.current = mapControls(frame.current, groups, setZoom, identify, offer);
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
        <${Figure} key=${name} view=${name} highlight=${highlight} x=${280 + index * 560} color=${color} select=${offer} />
      `)}
    </svg>
    <span class="map-label" role="status" hidden></span>
    </div>
    </div>
    ${bar('map')}
    ${showList && html`<div class="muscle-browser">
      <div class="region-tabs" role="group" aria-label="Body region">
        ${sections.map(({ label }, i) => html`
          <button aria-pressed=${region === i} onClick=${() => {
            if (i !== region) { setRegion(i); clear(); }
          }}>${label}</button>`)}
      </div>
      <div class="region-grid" role="group" aria-label=${view + ' ' + sections[region].label}>
        ${sections[region].keys.map(key => html`
          <button key=${key} aria-pressed=${preview === key} onClick=${() => previewMuscle(key)}>
            <i style=${{ background: color(key) }}></i><span>${groups[key]}</span>
          </button>`)}
      </div>
      ${bar('grid') || (!preview && html`<div class="region-summary"><small>Tap a name to highlight it on the map</small></div>`)}
    </div>`}
  </div>`;
}

export function Body({ color, choice, browse = false }) {
  const [view, setView] = useState('Both');
  return html`<div class="anatomy">
    <${Seg} options=${views} value=${view} onChange=${v => { choice.clear(); setView(v); }} />
    <${MapView} browse=${browse} choice=${choice} key=${view} view=${view} color=${color} />
  </div>`;
}

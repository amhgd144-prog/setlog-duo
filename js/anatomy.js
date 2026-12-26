import { html, useState, useRef, useLayoutEffect } from './lib.js';
import { mapControls } from './map-controls.js';
import { Seg } from './ui.js';
import { groups } from './core/muscles.js';
import { figures } from './anatomy-paths.js';

const views = ['Both', 'Front', 'Back'].map((value) => ({ value, label: value }));

function Figure({ view, x, color, select }) {
  const { head, parts } = figures[view];
  return html`<g transform=${'translate(' + x + ' 0)'} data-view=${view.toLowerCase()}>
    ${[1, -1].map((side) => html`
      <g transform=${'scale(' + side + ' 1)'}>
        ${parts.map(([key, d, detail]) => key
          ? html`<path d=${d} data-muscle=${key} aria-label=${groups[key]} fill=${color(key)} onClick=${() => select(key)} />`
          : html`<path d=${d} stroke=${detail ? 'var(--surface)' : 'none'} pointer-events="none" />`
        )}
      </g>
    `)}
    <path d=${head} stroke=${view === 'Front' ? 'var(--surface)' : 'none'} pointer-events="none" />
  </g>`;
}

function MapView({ view, color, select }) {
  const frame = useRef(null);
  const controls = useRef(null);
  const [zoom, setZoom] = useState(1);
  useLayoutEffect(() => {
    controls.current = mapControls(frame.current, groups, setZoom);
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
    <div ref=${frame} class=${both ? 'map-frame' : 'map-frame single'}>
    <svg viewBox=${both ? '0 0 1120 1254' : '0 0 560 1254'}
      aria-label=${(both ? 'Front and back' : view) + ' muscle map'}
      fill="var(--map-body)" stroke="var(--surface)" stroke-linejoin="round" stroke-width="4">
      ${visible.map((name, index) => html`
        <${Figure} key=${name} view=${name} x=${280 + index * 560} color=${color} select=${select} />
      `)}
    </svg>
    <span class="map-label" hidden></span>
    </div>
  </div>`;
}

export function Body({ color, select }) {
  const [view, setView] = useState('Both');
  return html`<div class="anatomy">
    <${Seg} options=${views} value=${view} onChange=${setView} />
    <${MapView} key=${view} view=${view} color=${color} select=${select} />
  </div>`;
}

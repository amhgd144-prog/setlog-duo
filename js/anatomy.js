import { html, useState } from './lib.js';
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
          ? html`<path d=${d} data-muscle=${key} fill=${color(key)} onClick=${() => select(key)}>
              <title>${groups[key]}</title>
            </path>`
          : html`<path d=${d} stroke=${detail ? 'var(--surface)' : 'none'} pointer-events="none" />`
        )}
      </g>
    `)}
    <path d=${head} stroke=${view === 'Front' ? 'var(--surface)' : 'none'} pointer-events="none" />
  </g>`;
}

export function Body({ color, select }) {
  const [view, setView] = useState('Both');
  const both = view === 'Both';
  const visible = both ? ['Front', 'Back'] : [view];
  return html`<div class="anatomy">
    <${Seg} options=${views} value=${view} onChange=${setView} />
    <svg class=${both ? "" : "single"} viewBox=${both ? '0 0 1120 1254' : '0 0 560 1254'}
      aria-label=${(both ? 'Front and back' : view) + ' muscle map'}
      fill="var(--map-body)" stroke="var(--surface)" stroke-linejoin="round" stroke-width="4">
      ${visible.map((name, index) => html`
        <${Figure} key=${name} view=${name} x=${280 + index * 560} color=${color} select=${select} />
      `)}
    </svg>
  </div>`;
}

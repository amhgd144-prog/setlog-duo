import { html, useRef } from '../lib.js';
import { groups, mapping, roles } from '../core/muscles.js';
import { rankingsFor, tiers } from '../core/rankings.js';
import { S, useStore, visibleProfileId } from '../store.js';
import { Screen, push } from '../ui.js';
import { Icon } from '../icons.js';

function RankedExercise({ row, muscle, pid }) {
  const { ex, confidence, reason, setup } = row;
  const role = roles[mapping(ex)[muscle]];
  return html`<details class="rank-row">
    <summary>
      <span><b>${ex.name}</b><small>${confidence} confidence</small></span>
      <${Icon} name="chevronDown" size=${18} />
    </summary>
    <div class="rank-reason">
      <p>${reason}</p>
      <p><strong>Setup</strong> · ${setup}</p>
      <p>${role ? role + ' in your muscle map' : 'Unassigned in your muscle map'}</p>
      <button onClick=${() => push('exercise', { id: ex.id, profileId: pid })}>
        View exercise <${Icon} name="chevronRight" size=${16} />
      </button>
    </div>
  </details>`;
}

export function ExerciseRankings({ k, pid }) {
  useStore('exercises', 'settings', 'profiles', 'profile');
  const sections = useRef({});
  const who = visibleProfileId(pid);
  const ranked = rankingsFor(S.exercises, k);
  const letters = Object.keys(tiers);
  const count = letters.reduce((sum, t) => sum + ranked[t].length, 0);
  function jump(tier) {
    const section = sections.current[tier];
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start' });
  }
  return html`<${Screen} nav=${{ back: 'Back', title: 'Exercise rankings' }}>
    <div class="rank-page">
      <h1>${groups[k]}</h1>
      <div class="rank-caption">Muscle growth · ${count} ${count === 1 ? 'exercise' : 'exercises'}</div>
      ${count ? html`
        <nav class="rank-jumps" aria-label="Jump to tier">
          ${letters.map(t => html`<button key=${t} data-tier=${t}
            disabled=${!ranked[t].length} onClick=${() => jump(t)}
            aria-label=${t + ' tier, ' + tiers[t] + ', ' + ranked[t].length + ' exercises'}>
            <b>${t}</b><span>${ranked[t].length}</span>
          </button>`)}
        </nav>
        <details class="rank-help">
          <summary>How to read the tiers</summary>
          <p>Each tier rates an exercise for growing this muscle. Exercises within a tier are alphabetical. Tap a name for the reasoning and setup.</p>
          <p>Confidence describes evidence for the expected muscle response. A low-confidence S is a promising choice based mainly on mechanics. It has no proven lead over A.</p>
          <p>Only visible, rated built-ins appear. Tiers never affect muscle roles or set totals.</p>
        </details>
        ${letters.filter(t => ranked[t].length).map(t => html`
          <section key=${t} class="rank-group" data-tier=${t}>
            <h2 tabindex="-1" ref=${el => { sections.current[t] = el; }}>
              <span class="rank-letter">${t}</span>${tiers[t]}
              <span class="rank-count">${ranked[t].length}</span>
            </h2>
            ${ranked[t].map(row => html`<${RankedExercise} key=${row.ex.id} row=${row} muscle=${k} pid=${who} />`)}
          </section>`)}
      ` : html`<p>No rated exercises are visible for this muscle. Check hidden exercises in the exercise library.</p>`}
    </div>
  <//>`;
}

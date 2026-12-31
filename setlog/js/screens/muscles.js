import { Icon } from '../icons.js';
import { html, useState } from '../lib.js';
import { groups, roles, muscleTrends, directExercises, heatLevel, weeklyTargets, periodTarget } from '../core/muscles.js';
import { Body, useMuscleChoice, palette } from '../anatomy.js';
import { S, setSetting, useStore, workoutsFor, profileLabel, visibleProfileId } from '../store.js';
import { push, Seg, Screen } from '../ui.js';
import { setText } from '../format.js';
import { fmt, fmtNum, plural, relDayLower } from '../util.js';

const colors = ['var(--map-primary)', 'var(--map-secondary)', 'var(--map-stabilizer)'];
const keys = Object.keys(groups);
export function MusclePicker({ map, change }) {
  const [role, setRole] = useState(0);
  const choice = useMuscleChoice(toggle, k => {
    const verb = map[k] === role ? 'Remove' : map[k] == null ? 'Add as' : 'Change to';
    return verb + ' ' + roles[role];
  });
  function chooseRole(i) {
    choice.clear();
    setRole(i);
  }
  function toggle(k) {
    const next = { ...map };
    if (next[k] === role) delete next[k];
    else next[k] = role;
    change(next);
  }
  return html`<section class="mus">
    <strong>Muscle involvement</strong>
    <${Seg}
      options=${roles.map((label, value) => ({ label, value }))}
      value=${role}
      onChange=${chooseRole}
    />
    <${Body} color=${(k) => colors[map[k]] || palette[0]} choice=${choice} />
    <small>Choose a role, preview a muscle, then confirm the change.</small>
    ${roles.map(
      (name, i) =>
        html`<button class="mrow" onClick=${() => chooseRole(i)}>
          <b><i style=${{ background: colors[i] }} />${name}</b
          ><span
            >${
              keys
                .filter((k) => map[k] === i)
                .map((k) => groups[k])
                .join(', ') || '+ Add'
            }</span
          >
        </button>`,
    )}
    <details>
      <summary>Select muscles from list</summary>
      ${keys.map((k) => html`<button class="mrow" onClick=${() => choice.offer(k, 'list')}>${groups[k]}<strong>${roles[map[k]] || '+'}</strong></button>${choice.bar('list', k)}`)}
    </details>
    <small>Changes apply to all past sessions.</small>
  </section>`;
}
const metrics = ['Weighted', 'Direct', 'Indirect', 'Stabilizer'];
const metricName = metric => metrics[metric === 'weighted' ? 0 : +metric + 1];
const frequency = a => a.trainingDays + (a.trainingDays === 1 ? ' training day' : ' training days');
const periodLabel = days => days ? 'Last ' + days + ' days vs previous ' + days + ' days' : 'All time';
function comparison(a) {
  if (a.previous === null) return '';
  const delta = a.value - a.previous;
  return 'vs ' + a.previous + ' (' + (delta > 0 ? '+' : '') + delta + ')';
}
function WeeklyChange({ baseline }) {
  const { average, recent, count, delta } = baseline;
  if (average == null) return html`<small>Weekly comparison appears after a full prior week of logging.</small>`;
  return html`<div class="weekly-change">
    <span>Last 7 days <b>${recent}</b></span>
    <span>${count}-week avg <b>${fmtNum(average, 2)}</b></span>
    <span>Change <b>${delta > 0 ? '+' : ''}${fmtNum(delta, 2)}</b></span>
  </div>`;
}

function useData() {
  useStore('workouts', 'exercises', 'profiles', 'profile', 'settings');
}
export function Muscles() {
  useData();
  const [selected, user] = useState(S.activeProfile),
    [days, period] = useState(7),
    [metric, choose] = useState('weighted'),
    [factor, weight] = useState(0.5);
  const pid = visibleProfileId(selected);
  const { result, missing } = muscleTrends(workoutsFor(pid), S.exercises, { days, metric, factor });
  const number = k => result[k].value;
  const sorted = keys.slice().sort((a, b) => number(b) - number(a));
  const max = Math.max(1, number(sorted[0]));
  const targetKey = 'weeklySetTarget_' + pid;
  const weeklyGoal = periodTarget(S.settings[targetKey], 7);
  const target = periodTarget(weeklyGoal, days);
  const color = (k) => palette[heatLevel(number(k), max, target)];
  const weekly = result[keys[0]].baseline;
  const select = (k) => push('muscle', { k, pid, days, factor, metric });
  const choice = useMuscleChoice(select, () => 'Details', number);
  return html`<div class="mus">
    <div class="muscle-controls">
      ${S.settings.duoEnabled && html`<${Seg}
        options=${['p1', 'p2'].map((value) => ({ label: profileLabel(value), value }))}
        value=${pid}
        onChange=${id => { choice.clear(); user(id); }}
      />`}
      <div class="muscle-filters">
        <label>
          <select aria-label="Set type" class="select" onChange=${(e) => choose(e.target.value)}>
            ${metrics.map((v, i) => html`<option value=${i ? String(i - 1) : 'weighted'} selected=${metric === (i ? String(i - 1) : 'weighted')}>${v} sets</option>`)}
          </select>
          <${Icon} name="chevronDown" size=${16} />
        </label>
        <label>
          <select class="select" aria-label="Period" onChange=${(e) => period(+e.target.value)}>
            ${[7, 14, 30, 90, 0].map((n) => html`<option value=${n} selected=${days === n}>${n ? 'Last ' + n + ' days' : 'All time'}</option>`)}
          </select>
          <${Icon} name="chevronDown" size=${16} />
        </label>
      </div>
    </div>
    <section class="plot muscle-plot">
      <${Body} browse choice=${choice} color=${color} />
      <div class="mlegend">
        0 ${palette.map((c) => html`<i style=${{ background: c }} />`)} ${target ? target + '+' : number(sorted[0])} sets
      </div>
    </section>
    <details>
      <summary>Map colors · ${weeklyGoal ? weeklyGoal + ' sets/week' : 'Auto'}</summary>
      <label class="row">
        Weekly target per muscle
        <select class="select" aria-label="Weekly target per muscle" onChange=${e => setSetting(targetKey, +e.target.value)}>
          <option value="0" selected=${!weeklyGoal}>Auto</option>
          ${weeklyTargets.map(n => html`<option value=${n} selected=${weeklyGoal === n}>${n}</option>`)}
        </select>
      </label>
      <p>Auto scales colors to your highest count. With a target, the darkest shade starts at your goal for the selected period. All time always uses Auto.</p>
    </details>
    <details>
      <summary>How sets count · indirect ×${factor}</summary>
      <p>
        Weighted sets include primary sets plus the selected fraction of secondary sets. Count stabilizers separately. Warm-ups are excluded. These are estimates of
        involvement. Timed activities count per set, regardless of minutes.
      </p>
      <${Seg}
        options=${[0, 0.25, 0.5, 0.75, 1].map((value) => ({ value, label: '×' + value }))}
        value=${factor}
        onChange=${weight}
      />
    </details>
    ${
      missing.size > 0 &&
      html`<details>
        <summary>${missing.size} unmapped exercises</summary>
        ${[...missing].map((id) => html`<button class="mrow" onClick=${() => push('exercise', { id })}>${S.exercises.get(id)?.name} ›</button>`)}
      </details>`
    }
    <details class="weekly-overview">
      <summary>Weekly volume trends</summary>
      <small>Last 7 days vs the average of up to 5 prior full weeks. ${metricName(metric)} sets, including weeks with zero sets.</small>
      ${!weekly.count ? html`<${WeeklyChange} baseline=${weekly} />` : html`
        <div class="week-grid week-head"><span>Muscle</span><span>7 days</span><span>${weekly.count} wk avg</span><span>Change</span></div>
        ${keys.slice().sort((a, b) => Math.abs(result[b].baseline.delta) - Math.abs(result[a].baseline.delta))
          .map(k => {
            const { recent, average, delta } = result[k].baseline;
            return html`<button class="week-row week-grid" key=${k} onClick=${() => choice.offer(k, 'weekly')}>
              <strong>${groups[k]}</strong><span>${recent}</span><span>${fmtNum(average, 2)}</span>
              <b>${delta > 0 ? '+' : ''}${fmtNum(delta, 2)}</b>
            </button>${choice.bar('weekly', k, recent)}`;
          })}`}
    </details>
    <section class="plot">
      <strong>${metricName(metric)} sets</strong>
      <div><small>${periodLabel(days)}</small></div>
      ${sorted.map(
        (k) =>
          html`<button class="mrow muscle-trend" onClick=${() => choice.offer(k, 'list')}>
            <span><i style=${{ background: color(k) }} />${groups[k]}
              <small>${frequency(result[k])} · ${result[k].last == null ? 'Never logged' : 'Last trained ' + relDayLower(result[k].last)}</small>
            </span>
            <span class="tnum"><b>${number(k)} ›</b><small>${comparison(result[k])}</small></span>
          </button>${choice.bar('list', k)}`,
      )}
    </section>
  </div>`;
}
function MuscleSection({ title, children, className = '' }) {
  return html`<details open class=${('mus-section ' + className).trim()}>
    <summary>${title}<${Icon} name="chevronDown" size=${18} /></summary>
    ${children}
  </details>`;
}

export function MuscleDetail({ k, pid, days, factor, metric = 'weighted' }) {
  useData();
  const [selected, user] = useState(pid),
    [limit, more] = useState(15);
  const who = visibleProfileId(selected);
  const a = muscleTrends(workoutsFor(who), S.exercises, { days, metric, factor }).result[k];
  const direct = directExercises(S.exercises, k);
  const directRow = ex => html`<button key=${ex.id} class="mrow"
    onClick=${() => push('exercise', { id: ex.id, profileId: who })}>${ex.name}<span>›</span></button>`;
  const { weeks } = a;
  const max = Math.max(1, ...weeks.map((v) => v.n));
  const contributions = new Map();
  for (const { ex, sets, r } of a.rows) {
    const row = contributions.get(ex.id) || { ex, r, n: 0 };
    row.n += sets.length;
    contributions.set(ex.id, row);
  }
  return html`<${Screen} nav=${{ back: 'Progress', title: groups[k] }}>
    <div class="mus">
      ${S.settings.duoEnabled && html`<${Seg}
        options=${['p1', 'p2'].map((value) => ({ label: profileLabel(value), value }))}
        value=${who}
        onChange=${user}
      />`}
      <div class="plot">
        <strong>${metricName(metric)} sets · ${a.value} ${comparison(a)}</strong>
        <div><small>${periodLabel(days)}</small></div>
        <div><small>${frequency(a)} · ${a.last == null ? 'Never logged' : 'Last trained ' + fmt.medium(a.last)}</small></div>
        <div class="progress-stats">
          ${['Direct', 'Indirect', 'Weighted'].map((t, i) => html`<div><small>${t}</small><b>${[a.counts[0], a.counts[1], a.weighted][i]}</b></div>`)}
        </div>
        <small>Weighted uses indirect ×${factor} · ${a.counts[2]} stabilizer sets counted separately</small>
      </div>
      <div class="plot">
        <b>Weekly ${metricName(metric).toLowerCase()} sets</b>
        <div class="mbars">
          ${weeks.map((v) => html`<div>${v.n}<i style=${{ height: (v.n * 90) / max + 'px' }} /><small>${new Date(v.start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></div>`)}
        </div>
        <small>Seven-day blocks ending today</small>
        <${WeeklyChange} baseline=${a.baseline} />
      </div>
      <button class="rank-link" onClick=${() => push('rankings', { k, pid: who })}>
        <span class="rank-letter" data-tier="S"><${Icon} name="trophy" size=${19} /></span>
        <span>Exercise rankings<small>Muscle growth · S to C</small></span>
        <${Icon} name="chevronRight" size=${19} />
      </button>
      <${MuscleSection} title=${'History · ' + plural(new Set(a.rows.map(x => x.w.id)).size, 'session')}>
        ${!a.rows.length && html`<small>No sets logged in this period.</small>`}
        ${a.rows.slice(0, limit).map(({ w, ex, e, sets, r }) => html`<button class="mhistory"
          onClick=${() => push('workout-detail', { id: w.id })}>
          <span class="row">
            <small>${fmt.short(w.startedAt)} · ${fmt.time(w.startedAt)}</small>
            <span class="tag">${roles[r]}</span>
          </span>
          <b>${ex.name}</b>${sets.map(s => setText(s, e.category || ex.category)).join(' · ')}
        </button>`)}
        ${a.rows.length > limit && html`<button class="btn btn-block" onClick=${() => more(limit + 20)}>Show more</button>`}
      <//>
      <${MuscleSection} className="direct-exercises" title=${'Direct exercises (' + direct.length + ')'}>
        <div><small>${direct.length ? 'Primary muscle in the exercise library' : 'No visible exercises list this muscle as primary.'}</small></div>
        ${direct.slice(0, 4).map(directRow)}
        ${direct.length > 4 && html`<details><summary>More exercises (${direct.length - 4})</summary>
          ${direct.slice(4).map(directRow)}
        </details>`}
      <//>
      <${MuscleSection} title="Contributing exercises · all roles">
        ${!contributions.size && html`<small>No contributions in this period.</small>`}
        ${[...contributions.values()].map(({ ex, n, r }) => html`<button class="mrow"
          onClick=${() => push('exercise', { id: ex.id, profileId: who })}>${ex.name}<span>${n} ${roles[r]} ›</span></button>`)}
      <//>
    </div><//
  >`;
}

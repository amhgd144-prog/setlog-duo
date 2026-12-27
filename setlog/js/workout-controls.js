import { exerciseComplete, exerciseProgress } from './core/duo.js';
import { html, useState, useEffect } from './lib.js';
import { S, profileLabel, getProfile, stats } from './store.js';
import { fmt, parseNum, numToInput } from './util.js';
import { setText, SET_TYPE_NAME } from './format.js';
import { setToDraft } from './core/drafts.js';
import { comparisonRows } from './core/sessions.js';
import { Icon } from './icons.js';
import { openDialog, toast } from './ui.js';

// Read card order on demand so a delayed move or repeated exercise never
// sends the user to a different instance of the same movement.
export async function jumpToExercise(a, scroll) {
  const entries = new Map(a.exercises.map(e => [String(e.id), e]));
  const cards = [...scroll.querySelectorAll('.ex-block[data-entry]')];
  if (!cards.length) return;
  const card = await openDialog(close => html`
    <div class="dialog workout-dialog" role="dialog" aria-label="Jump to exercise">
      <h3>Jump to exercise</h3>
      <div class="workout-dialog-body">
        ${cards.map(el => {
          const entry = entries.get(el.dataset.entry);
          const counts = exerciseProgress(entry, a.profileId);
          return html`<button class="jump-item" onClick=${() => close(el)}>
            <strong>${el.getAttribute('aria-label')}</strong>
            <span class="jump-counts">
              ${counts.map(({ id, done, total }) => html`
                <span style=${{ '--user-color': getProfile(id).color }}>
                  ${profileLabel(id)} ${done}/${total}
                  ${total > 0 && done === total && html`<${Icon} name="check" size=${14}/>`}
                </span>`)}
              ${!counts.length && 'Skipped'}
            </span>
          </button>`;
        })}
      </div>
      <button class="btn btn-block" onClick=${() => close()}>Cancel</button>
    </div>`);
  if (!card?.isConnected) return;
  card.querySelector('button[aria-expanded="false"].fold-toggle')?.click();
  requestAnimationFrame(() => {
    card.scrollIntoView({ block: 'start' });
    card.querySelector('.ex-title')?.focus({ preventScroll: true });
  });
}

export function ProgressBars({ a, onJump }) {
  const counts = a.exercises.flatMap(entry => exerciseProgress(entry, a.profileId));
  return (a.byProfile || a.mode === 'duo' ? ['p1', 'p2'] : [a.profileId]).map((pid) => {
    const mine = counts.filter(c => c.id === pid);
    const done = mine.reduce((sum, c) => sum + c.done, 0);
    const total = mine.reduce((sum, c) => sum + c.total, 0);
    return html`<button class="session-count" disabled=${!a.exercises.length} onClick=${onJump} aria-haspopup="dialog">
      <span>${profileLabel(pid)}</span
      ><progress
        style=${{ '--bar-color': getProfile(pid).color }}
        max=${total || 1}
        value=${done}
      /><small>${done}/${total}</small>
      ${a.exercises.length > 0 && html`<${Icon} name="chevronRight" size=${14}/>`}
    </button>`;
  });
}
export function useFold(entry, pid, enabled, setFinishedIds) {
  const list = exerciseProgress(entry, pid);
  const complete = enabled && exerciseComplete(entry);
  const [closed, set] = useState(complete);
  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      set(complete);
      setFinishedIds(ids => {
        if (ids.has(entry.id) === complete) return ids;
        const next = new Set(ids);
        if (complete) next.add(entry.id);
        else next.delete(entry.id);
        return next;
      });
    };
    if (!complete) {
      update();
      return;
    }
    const t = setTimeout(update, 850);
    return () => clearTimeout(t);
  }, [enabled, complete, entry.id, setFinishedIds]);
  const summary = list
    .map(({ id, done, total }) => profileLabel(id) + ' ' + done + '/' + total)
    .join(' · ');
  const button =
    enabled &&
    html`<button
      class="icon-btn accent fold-toggle" aria-expanded=${!closed}
      aria-label=${closed ? 'Expand exercise' : 'Collapse exercise'}
      onClick=${() => set(!closed)}
    >
      ${closed ? '▸' : '▾'}
    </button>`;
  return { button, closed: enabled && closed, summary };
}
export function Previous({ pid, entry, lane, cat, onChange, rows, prevSets, before }) {
  const sessions = (stats(pid).byExercise.get(entry.exerciseId) || []).filter(
    (s) => s.startedAt < before,
  );
  const prev = sessions[0];
  if (!prev) return null;
  const shown = new Set(rows.map((r) => r.prev));
  const extras = (prevSets || []).filter((s) => !shown.has(s));
  const note = prev.entry.notes;
  const history = () => openDialog(close => html`
    <${RecentSessions} sessions=${sessions.slice(0, 5)} pid=${pid} cat=${cat}
      name=${S.exercises.get(entry.exerciseId)?.name} close=${close}/>`);
  return html`<div class="prior">
    <button onClick=${history}>
      ${note && html`<${Icon} name="note" size=${15} />`} Last time · ${prev.entry.sets.length} sets ›
    </button>
    ${
      extras.length > 0 &&
      html`<details>
        <summary>
          +${extras.length} more${prevSets !== prev.entry.sets ? ' in template history' : ''}
        </summary>
        ${extras.map(
          (s) =>
            html`<button
              class="mrow"
              onClick=${() => {
                lane.sets.push({ ...setToDraft(s, S.settings, false), rpe: '' });
                onChange();
              }}
            >
              ${setText(s, cat)} ＋
            </button>`,
        )}
      </details>`
    }
  </div>`;
}
// Restrict drag handling to number fields. Vertical movement stays native.
export function scrub(field, set, ph, step, change) {
  if (set.done || !['w', 'r'].includes(field)) return {};
  return {
    onPointerDown: (e) => {
      const el = e.currentTarget;
      if (!e.isPrimary || e.button !== 0) return;
      const x = e.clientX,
        y = e.clientY,
        old = set[field],
        base = parseNum(old || ph[field]) || 0;
      let drag = false,
        last = 0;
      function move(ev) {
        const dx = ev.clientX - x,
          dy = ev.clientY - y;
        if (!drag && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) return stop();
        if (!drag && Math.abs(dx) < 13) return;
        drag = true;
        const n = Math.trunc(dx / 18);
        if (n === last) return;
        last = n;
        set[field] = n ? numToInput(Math.max(0, base + n * (field === 'w' ? step : 1)), 3) : old;
        el.value = set[field];
        el.classList.add('scrubbing');
        navigator.vibrate?.(8);
      }
      function stop(ev) {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', stop);
        el.removeEventListener('pointercancel', stop);
        el.classList.remove('scrubbing');
        if (!drag) return;
        if (ev?.type === 'pointercancel') {
          set[field] = old;
          el.value = old;
          return;
        }
        el.blur();
        const block = (c) => {
          c.preventDefault();
          c.stopPropagation();
        };
        el.addEventListener('click', block, { once: true, capture: true });
        setTimeout(() => el.removeEventListener('click', block, true), 300);
        change();
      }
      el.setPointerCapture(e.pointerId);
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', stop);
      el.addEventListener('pointercancel', stop);
    },
  };
}

// Compare logged order. Keep unmatched rows and notes in their original column.
function RecentSessions({ sessions, pid, name, cat, close }) {
  const [indices, select] = useState(sessions.length > 1 ? [0, 1] : [0]);
  const pair = indices.map(i => sessions[i]);
  const rows = comparisonRows(pair);
  function change(col, value) {
    select(indices.map((old, i) => i === col ? value : old === value ? indices[col] : old));
  }
  return html`<div class="dialog workout-dialog" role="dialog" aria-label="Recent sessions">
    <div class="compare-heading">
      <small>${profileLabel(pid)} · Last time</small>
      <h3>${name}</h3>
    </div>
    <div class="workout-dialog-body">
      <table class="set-compare">
        <thead><tr><th scope="col">Set</th>
          ${pair.map((s, col) => html`<th scope="col">
            ${sessions.length === 1 ? fmt.short(s.startedAt) : html`
              <select aria-label=${'Session ' + (col + 1)} value=${indices[col]}
                onChange=${ev => change(col, Number(ev.target.value))}>
                ${sessions.map((item, index) => html`<option value=${index}>
                  ${fmt.short(item.startedAt)}${sessions.some(other => other !== item &&
                    fmt.short(other.startedAt) === fmt.short(item.startedAt)) ? ' ' + fmt.time(item.startedAt) : ''}
                </option>`)}
              </select>`}
            <small>${fmt.time(s.startedAt)}</small>
          </th>`)}
        </tr></thead>
        <tbody>
          ${rows.map((row, i) => html`<tr>
            <th scope="row">${i + 1}</th>
            ${row.map((set, col) => {
              const entry = pair[col].entry;
              return html`<td>${set ? setText(set, entry.category || cat) : '—'}
                ${set?.type && set.type !== 'normal' && html`<small>${SET_TYPE_NAME[set.type]}</small>`}
              </td>`;
            })}
          </tr>`)}
          ${pair.some(s => s.entry.notes) && html`<tr class="compare-notes">
            <th scope="row">Note</th>
            ${pair.map(s => html`<td>${s.entry.notes || '—'}</td>`)}
          </tr>`}
        </tbody>
      </table>
    </div>
    <button class="btn btn-block" onClick=${() => close()}>Close</button>
  </div>`;
}

import { html } from '../lib.js';
import { fmtClock } from '../util.js';
import { profileLabel } from '../store.js';
import { timeSummary } from '../core/exercise-time.js';

const clock = t => new Date(t).toLocaleTimeString(undefined, { hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function EntryTime({ block }) {
  if (!block) return html`<div class="entry-time">Exercise time —</div>`;
  return html`<div class="entry-time"><strong>${fmtClock(block.seconds)}</strong>
    <span>${clock(block.start)} – ${clock(block.end)}${block.overlap ? ' · Interleaved' : ''}</span></div>`;
}

export function TimeDetails({ point }) {
  return html`<span>${point.count} sets · ${point.blocks.length === 1 ?
    clock(point.blocks[0].start) + ' – ' + clock(point.blocks[0].end) : point.blocks.length + ' blocks'}
    ${point.overlap ? ' · Interleaved' : ''}</span>`;
}

export function TimeStats({ pid, color, points, selected }) {
  const current = selected?.pid === pid ? selected : points.at(-1);
  const { prev, change: diff, median, n } = timeSummary(points, current);
  const change = !prev ? 'No earlier match' : diff === 0 ? 'Same time' :
    fmtClock(Math.abs(diff)) + (diff < 0 ? ' shorter' : ' longer');
  return html`<section class="plot summary-plot time-stats">
    <div class="legend"><strong style=${{color, '--series':color}}>${profileLabel(pid)}</strong><span>${change}</span></div>
    <div class="progress-stats">
      <div><small>${current === points.at(-1) ? 'Latest' : 'Selected'}</small><strong>${fmtClock(current.y)}</strong></div>
      <div><small>Previous</small><strong>${prev ? fmtClock(prev.y) : '—'}</strong></div>
      <div><small>Median</small><strong>${fmtClock(median)}</strong></div>
    </div>
    <small>${n} matching ${n === 1 ? 'session' : 'sessions'} · ${current.count} sets · ${current.blocks.length > 1 ? current.blocks.length + ' blocks' : '1 block'}${current.overlap ? ' · Interleaved' : ''}</small>
  </section>`;
}

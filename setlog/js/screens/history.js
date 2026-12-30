// History tab: per-profile workout list, calendar, workout detail and editing.
import { exerciseTimes, editedTimes } from '../core/exercise-time.js';
import { historyTrend } from '../core/progress.js';
import { historyTemplates } from '../core/templates.js';
import { LineChart } from '../charts.js';
import { EntryTime } from './timing-ui.js';
import { tr } from '../i18n.js';
import { html, useState, useRef } from '../lib.js';
import { Icon } from '../icons.js';
import {
  S, useStore, stats, getWorkout, deleteWorkout, saveWorkout, exName, applyExercisePatches,
  workoutsFor, allSessions, profileLabel, withProfileCalc, profileOfRecord, pairedDuoWorkout, setActiveProfile,
} from '../store.js';
import { workoutVolume, bestSet, est1RM, hasLoadRecords, PR_LABEL } from '../calc.js';
import { WorkoutEditor } from '../editor.js';
import { beginWorkout } from '../sheet.js';
import { entryToDraft, draftEntries } from '../core/drafts.js';
import {
  Screen, Empty, push, pop, actionSheet, confirmDialog, toast, useForce, Seg, useLeaveGuard,
  ProfileSwitcher, ProfileBadge,
} from '../ui.js';
import {
  uid, fmt, fmtDur, fmtClock, startOfMonth, addMonths, startOfDay, startOfWeek, addDays, DAY, toLocalInput, plural, fmtNum,
} from '../util.js';
import { volume, setText, setLabels, w as fmtW, wUnit } from '../format.js';
import { shareText } from '../io.js';

// Keep the compact two-column layout for workouts logged before timing.
function historyIntervals(w) {
  const hasChecks = w.exercises.some(e => e.sets.some(s => Number.isSafeInteger(s.completedAt)));
  return hasChecks ? exerciseTimes(w) : null;
}

export function WorkoutCard({ w, onClick }) {
  const pid = profileOfRecord(w);
  const prs = stats(pid).prsByWorkout.get(w.id)?.length || 0;
  const intervals = historyIntervals(w);
  const vol = withProfileCalc(pid, () => workoutVolume(w, S.exercises));
  const lines = w.exercises.slice(0, 6);
  return html`<button class="wcard" onClick=${onClick}>
    <div class="top">
      <div class="name">${w.name}</div>
      ${S.settings.duoEnabled && w.duoGroupId && html`<span class="duo-tag">${tr('Duo')}</span>`}
    </div>
    <div class="date"><${Icon} name="calendar" size=${15} />${fmt.medium(w.startedAt)} · ${fmt.time(w.startedAt)}</div>
    <div class="facts">
      <span><${Icon} name="clock" />${fmtDur((w.endedAt || w.startedAt) - w.startedAt)}</span>
      ${vol > 0 && html`<span><${Icon} name="weight" />${volume(vol)}</span>`}
      ${prs > 0 && html`<span class="gold"><${Icon} name="trophy" />${prs} ${prs > 1 ? tr('PRs') : tr('PR')}</span>`}
    </div>
    <div class=${intervals ? "ex-lines with-times" : "ex-lines"}>
      <div class="h">${tr('Exercise')}</div>
      ${intervals && html`<div class="h" style="text-align:right">Time</div>`}
      <div class="h" style="text-align:right">${tr('Best set')}</div>
      ${lines.map((e) => {
        const ex = S.exercises.get(e.exerciseId);
        const b = bestSet(e.sets, e.category || ex?.category, S.settings.formula);
        return html`<div class="ellipsis" key=${e.id + 'n'}>${e.sets.length} × ${ex?.name || tr('Unknown exercise')}</div>
          ${intervals && html`<div class="exercise-clock" key=${e.id + 'clock'}>
            ${intervals.has(e) ? fmtClock(intervals.get(e).seconds) : '—'}</div>`}
          <div class="v" key=${e.id + 'v'}>${b ? setText(b, e.category || ex?.category) : ''}</div>`;
      })}
    </div>
    ${w.exercises.length > 6 && html`<div class="more">${tr('+ {n} more', { n: w.exercises.length - 6 })}</div>`}
  </button>`;
}

export function HistoryTab() {
  useStore('workouts', 'exercises', 'settings', 'profiles', 'profile', 'activeProfile', 'templates');
  const [view, setView] = useState('list');
  const [limit, setLimit] = useState(30);
  const [filter, setFilter] = useState(null);
  const all = workoutsFor(S.activeProfile);
  const options = historyTemplates(all, S.templates);
  const selected = filter?.pid === S.activeProfile && options.some(t => t.id === filter.id) ? filter.id : '';
  const ws = selected ? all.filter(w => w.templateId === selected) : all;
  const picker = options.length > 0 && html`<label class="history-filter">Template
    <select aria-label="Filter by template" class="select" value=${selected} onChange=${e => {
      setFilter({ pid: S.activeProfile, id: e.target.value });
      setLimit(30);
    }}>
      <option value="">All</option>
      ${options.map(t => html`<option key=${t.id} value=${t.id}>${t.label} (${t.count})</option>`)}
    </select><${Icon} name="chevronDown" size=${16} /></label>`;
  const past = html`<button class="btn btn-tinted btn-block past-log" onClick=${() => push('workout-edit', { forProfile: S.activeProfile })}><${Icon} name="plus" size=${18} />Log past workout</button>`;
  const toggle = html`<button class="nav-btn" id="history-view" onClick=${() => setView(view === 'list' ? 'cal' : 'list')}
    aria-label=${view === 'list' ? tr('Show calendar') : tr('Show list')}><${Icon} name=${view === 'list' ? 'calendar' : 'list'} /></button>`;
  if (!ws.length) {
    return html`<${Screen} variant="journal-history" large=${tr('History')}>
      <${ProfileSwitcher} style="margin-bottom:12px" />${past}
      <${Empty} icon="history" title=${tr('No workouts yet')} text=${tr('Finished workouts land here with their best sets, records and totals. Coming from Strong? Import your history in Profile → Settings.')} />
    <//>`;
  }
  if (view === 'cal') {
    return html`<${Screen} variant="journal-history" large=${tr('History')} nav=${{ right: toggle }}>
      <${ProfileSwitcher} style="margin-bottom:12px" />${past}
      ${picker}
      <${Calendar} key=${S.activeProfile + ':' + selected} ws=${ws} />
    <//>`;
  }
  const groups = [];
  let cur = null;
  for (const w of ws.slice(0, limit)) {
    const m = startOfMonth(w.startedAt);
    if (!cur || cur.m !== m) { cur = { m, items: [] }; groups.push(cur); }
    cur.items.push(w);
  }
  const monthCount = (m) => ws.filter((w) => startOfMonth(w.startedAt) === m).length;
  return html`<${Screen} variant="journal-history" large=${tr('History')} nav=${{ right: toggle }}>
    <${ProfileSwitcher} style="margin-bottom:6px" />${past}
    ${picker}
    ${groups.map((g) => html`<div key=${g.m}>
      <div class="month-head"><h3>${fmt.monthYear(g.m)}</h3><span>${plural(monthCount(g.m), 'workout')}</span></div>
      ${g.items.map((w) => html`<${WorkoutCard} key=${w.id} w=${w} onClick=${() => push('workout-detail', { id: w.id })} />`)}
    </div>`)}
    ${ws.length > limit && html`<button class="btn btn-tinted btn-block" onClick=${() => setLimit(limit + 40)}>${tr('Show older workouts')}</button>`}
  <//>`;
}

function Calendar({ ws }) {
  const [month, setMonth] = useState(startOfMonth(Date.now()));
  const [sel, setSel] = useState(null);
  const byDay = new Map();
  for (const w of ws) {
    const d = startOfDay(w.startedAt);
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d).push(w);
  }
  const weekStart = S.settings.weekStart;
  const gridStart = startOfWeek(month, weekStart);
  const days = [];
  for (let i = 0; i < 42; i++) days.push(addDays(gridStart, i));
  const nextMonth = addMonths(month, 1);
  const rows = days[35] >= nextMonth ? 5 : 6;
  const inMonth = ws.filter((w) => w.startedAt >= month && w.startedAt < nextMonth);
  const today = startOfDay(Date.now());
  const selected = sel ? byDay.get(sel) || [] : [];
  const totalTime = inMonth.reduce((a, w) => a + ((w.endedAt || w.startedAt) - w.startedAt), 0);
  const activeDays = new Set(inMonth.map((w) => startOfDay(w.startedAt))).size;
  return html`<div>
    <div class="cal">
      <div class="cal-head">
        <button class="icon-btn" onClick=${() => { setMonth(addMonths(month, -1)); setSel(null); }} aria-label=${tr('Previous month')}><${Icon} name="chevronLeft" /></button>
        <strong>${fmt.monthYear(month)}</strong>
        <button class="icon-btn" onClick=${() => { setMonth(addMonths(month, 1)); setSel(null); }} aria-label=${tr('Next month')}><${Icon} name="chevronRight" /></button>
      </div>
      <div class="cal-grid">
        ${days.slice(0, 7).map((d) => html`<div class="wd" key=${'w' + d}>${fmt.weekdayNarrow(d)}</div>`)}
        ${days.slice(0, rows * 7).map((d) => {
          const has = byDay.has(d);
          const cls = ['cal-day', d < month || d >= nextMonth ? 'out' : '', d === today ? 'today' : '', has ? 'has' : '', sel === d ? 'sel' : ''].join(' ');
          return html`<button key=${d} class=${cls} onClick=${() => setSel(has ? d : null)} aria-label=${fmt.full(d) + (has ? ', workout' : '')}>${new Date(d).getDate()}</button>`;
        })}
      </div>
      <div class="cal-stats">
        <div><div class="v tnum">${inMonth.length}</div><div class="k">${tr('Workouts')}</div></div>
        <div><div class="v tnum">${activeDays}</div><div class="k">${tr('Days trained')}</div></div>
        <div><div class="v tnum">${fmtDur(totalTime)}</div><div class="k">${tr('Time')}</div></div>
      </div>
    </div>
    ${sel && html`<div class="month-head"><h3>${fmt.full(sel)}</h3></div>
      ${selected.map((w) => html`<${WorkoutCard} key=${w.id} w=${w} onClick=${() => push('workout-detail', { id: w.id })} />`)}`}
    ${!sel && inMonth.length > 0 && html`<p class="footnote center">${tr('Tap a highlighted day to see that workout.')}</p>`}
  </div>`;
}

// ---------- detail ----------
export function workoutAsText(w) {
  const pid = profileOfRecord(w);
  const lines = [`${w.name} (${profileLabel(pid)}) — ${fmt.medium(w.startedAt)}`];
  const vol = withProfileCalc(pid, () => workoutVolume(w, S.exercises));
  lines.push([fmtDur(w.endedAt - w.startedAt), vol ? volume(vol) : null].filter(Boolean).join(' · '));
  if (w.notes) lines.push(w.notes);
  for (const e of w.exercises) {
    const ex = S.exercises.get(e.exerciseId);
    lines.push('', ex?.name || tr('Exercise'));
    const labels = setLabels(e.sets);
    e.sets.forEach((s, i) => lines.push(`  ${labels[i].padEnd(2)} ${setText(s, e.category || ex?.category)}`));
    if (e.notes) lines.push(`  ${tr('“{name}”', { name: e.notes })}`);
  }
  return lines.join('\n');
}

async function repeatWorkoutFlow(w, pid) {
  if (!S.settings.duoEnabled) return beginWorkout({ fromWorkout: w, mode: 'solo', profileId: 'p1' });
  const c = await actionSheet({
    title: tr('Do again as'),
    actions: [
      { label: tr('Solo ({name})', { name: profileLabel(pid) }), value: 'solo', icon: 'user' },
      { label: tr('Duo ({a} & {b})', { a: profileLabel('p1'), b: profileLabel('p2') }), value: 'duo', icon: 'play' },
    ],
  });
  if (!c) return;
  if (c === 'duo') beginWorkout({ fromWorkout: w, mode: 'duo' });
  else beginWorkout({ fromWorkout: w, mode: 'solo', profileId: pid });
}

const limitedTrend = {
  format: 'This exercise logs neither weight nor reps.',
  empty: 'No working set to compare in this workout.',
  single: 'Only one workout with a comparable set.',
  mixed: 'One weight is missing. Reps may be at different loads.',
  timed: 'Same weight. This exercise logs time instead of reps.',
};

function ExerciseTrend({ workout, entry, category, pid }) {
  const { points, metric, results, reason } = historyTrend(allSessions(entry.exerciseId, pid), workout, entry, category);
  const kg = results.at(-1)?.kg;
  const unit = (entry.category || category) === 'assisted_bw' ? 'kg assistance' : 'kg';
  const load = value => fmtNum(value, 4) + ' ' + unit;
  const label = metric === 'weight' ? 'Weight (' + unit + ')'
    : metric === 'reps' ? (kg == null ? 'Reps' : 'Reps at ' + load(kg)) : 'Best set';
  const result = p => [p.kg != null && load(p.kg), p.r != null && plural(p.r, 'rep')].filter(Boolean).join(' × ');
  const sameDay = results.length === 2 && startOfDay(results[0].x) === startOfDay(results[1].x);
  return html`<div class="history-trend">
    ${points && html`<div class="row"><strong>${label}</strong>
      <small>Best sets · ${plural(points.length, 'workout')}</small></div>
      <${LineChart} compact height=${86} points=${points} label=${'Best set · ' + label}
        fmtAxis=${v => fmtNum(v, 4)} pointLabel=${result} />`}
    ${reason && html`<small>${limitedTrend[reason]}</small>`}
    ${results.length > 0 && html`<div class="trend-results">
      ${results.map(p => html`<div key=${p.id}>
        <small>${p.id === workout.id ? 'This workout' : 'Previous'}</small>
        <strong>${result(p)}</strong>
        <small>${fmt.short(p.x)}${sameDay && ' · ' + fmt.time(p.x)}</small>
      </div>`)}
    </div>`}
  </div>`;
}

export function WorkoutDetailScreen({ id }) {
  useStore('workouts', 'exercises', 'settings', 'profiles', 'profile');
  const w = getWorkout(id);
  if (!w) return html`<${Screen} nav=${{ back: '' }}><${Empty} title=${tr('Workout not found')} text=${tr('It may have been deleted.')} /><//>`;
  const pid = profileOfRecord(w);
  const paired = pairedDuoWorkout(w);
  const intervals = historyIntervals(w);
  const st = stats(pid);
  const prSets = st.prSets;
  const vol = withProfileCalc(pid, () => workoutVolume(w, S.exercises));
  const prs = st.prsByWorkout.get(w.id) || [];
  const sets = w.exercises.reduce((n, e) => n + e.sets.length, 0);
  const menu = async () => {
    const c = await actionSheet({
      title: w.name,
      actions: [
        { label: tr('Edit workout'), value: 'edit', icon: 'edit' },
        { label: tr('Do this workout again'), value: 'again', icon: 'play' },
        { label: tr('Save as template'), value: 'template', icon: 'copy' },
        { label: tr('Share as text'), value: 'share', icon: 'share' },
        { label: tr('Delete workout'), value: 'delete', destructive: true, icon: 'trash' },
      ],
    });
    if (c === 'edit') push('workout-edit', { id: w.id });
    if (c === 'again') await repeatWorkoutFlow(w, pid);
    if (c === 'template') push('template-edit', { fromWorkoutId: w.id });
    if (c === 'share') {
      const r = await shareText(workoutAsText(w), w.name);
      if (r === 'copied') toast(tr('Copied to clipboard'));
      if (r === 'failed') toast(tr('Sharing isn’t available here'));
    }
    if (c === 'delete') {
      const ok = await confirmDialog({ title: tr('Delete this workout?'), message: tr('Its sets and records will be removed from your history.'), ok: tr('Delete'), destructive: true });
      if (ok) {
        const copy = JSON.parse(JSON.stringify(w));
        deleteWorkout(w.id);
        pop();
        toast(tr('Workout deleted'), { action: { label: tr('Undo'), fn: () => saveWorkout(copy) } });
      }
    }
  };
  return html`<${Screen} nav=${{ back: '', title: w.name, right: html`<button class="nav-btn" id="workout-menu" onClick=${menu} aria-label=${tr('Workout options')}><${Icon} name="more" /></button>` }}>
    <div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap">
      <${ProfileBadge} id=${pid} small />
      ${S.settings.duoEnabled && w.duoGroupId && html`<span class="tag">${tr('Shared workout')}</span>`}
    </div>
    <h1 class="large-title" style="font-size:28px;margin:6px 0 4px">${w.name}</h1>
    <p class="subtitle" style="margin:0 0 12px">${fmt.full(w.startedAt)} · ${fmt.time(w.startedAt)}–${fmt.time(w.endedAt)}</p>
    <div class="facts-row">
      <div class="fact"><div class="k">${tr('Duration')}</div><div class="v tnum">${fmtDur(w.endedAt - w.startedAt)}</div></div>
      <div class="fact"><div class="k">${tr('Volume')}</div><div class="v tnum">${vol ? volume(vol) : '—'}</div></div>
      <div class="fact"><div class="k">${prs.length ? tr('Records') : tr('Sets')}</div><div class="v tnum" style=${prs.length ? 'color:var(--gold)' : ''}>${prs.length || sets}</div></div>
    </div>
    ${paired && html`<button class="btn btn-sm btn-tinted btn-block" style="margin-top:8px"
      onClick=${() => { const pp = profileOfRecord(paired); setActiveProfile(pp); push('workout-detail', { id: paired.id }); }}>
      ${tr('View {name}’s workout', { name: profileLabel(profileOfRecord(paired)) })}</button>`}
    ${w.notes && html`<div class="card ink2" style="margin-top:8px;white-space:pre-wrap">${w.notes}</div>`}
    ${w.exercises.map((e) => {
      const ex = S.exercises.get(e.exerciseId);
      const labels = setLabels(e.sets);
      return html`<div class="detail-ex" key=${e.id}>
        <h4><button onClick=${() => push('exercise', { id: e.exerciseId })}>${ex?.name || tr('Unknown exercise')}</button></h4>
        ${intervals && html`<${EntryTime} block=${intervals.get(e)} />`}
        ${e.notes && html`<div class="small muted" style="margin:-2px 0 6px">${e.notes}</div>`}
        ${e.sets.map((s, i) => {
          const flags = prSets.get(s.id);
          const records = flags && tr('Personal records') + ' · ' + flags.map(f => PR_LABEL[f]).join(', ');
          const oneRm = ex && hasLoadRecords(e.category || ex.category) && s.type !== 'warmup' ? est1RM(s.w, s.r, S.settings.formula) : 0;
          return html`<div class="dset" key=${s.id || i}>
            <span class=${'n ' + s.type}>${labels[i]}</span>
            <span class="set-result">
              <span>${setText(s, e.category || ex?.category)}</span>
              ${records && html`<button class="pr-flag" aria-label=${records} onClick=${() => toast(records)}>
                <${Icon} name="trophy" />${tr('PR')}
              </button>`}
            </span>
            <span class="r">${oneRm ? `1RM ${fmtW(oneRm, 1)}` : ''}</span>
          </div>`;
        })}
        ${S.settings.historyTrends !== false && html`<${ExerciseTrend} workout=${w} entry=${e}
          category=${ex?.category} pid=${pid} />`}
      </div>`;
    })}
    <div class="stack" style="margin-top:18px">
      <button class="btn btn-tinted btn-block" onClick=${() => push('workout-edit', {id:w.id})}>Edit workout</button>
      <button class="btn btn-tinted btn-block" onClick=${() => repeatWorkoutFlow(w, pid)}><${Icon} name="play" />${tr('Do this workout again')}</button>
    </div>
  <//>`;
}

export function WorkoutEditScreen({ id, navKey, forProfile }) {
  useStore('exercises', 'settings');
  const force = useForce();
  const dirty = useRef(false);
  useLeaveGuard(navKey, () => dirty.current);
  const [draft] = useState(() => {
    const end = Math.floor(Date.now() / 60000) * 60000;
    const w = id ? getWorkout(id) : { id:uid(), profileId:forProfile, name:'Workout', exercises:[], startedAt:end-3600000, endedAt:end };
    if (!w) return null;
    return {
      kind: 'edit',
      id: w.id,
      profileId: profileOfRecord(w),
      duoGroupId: w.duoGroupId || null,
      name: w.name,
      notes: w.notes || '',
      startedAt: w.startedAt,
      endedAt: w.endedAt || w.startedAt + 3600000, sync: false,
      templateId: w.templateId || null,
      exercises: w.exercises.filter((e) => S.exercises.has(e.exerciseId)).map((e) => {
        const d = entryToDraft(e, S.settings);
        d.id = e.id;
        return d;
      }),
      source: w.source,
    };
  });
  if (!draft) return html`<${Screen} nav=${{ back: '' }}><${Empty} title=${tr('Workout not found')} /><//>`;
  const onChange = () => { dirty.current = true; force(); };
  const original = id && getWorkout(id);
  const paired = original && pairedDuoWorkout(original);
  const local = t => toLocalInput(t) + ':' + String(new Date(t).getSeconds()).padStart(2,'0');
  const duration = () => draft.endedAt - draft.startedAt;
  const changeDate = (event, start) => {
    const field = event.target;
    const t = new Date(field.value).getTime();
    if (!Number.isFinite(t)) return;
    if (local(t).slice(0,16) !== field.value.slice(0,16)) { field.value = ''; toast('Invalid local time'); return; }
    if (start) {
      draft.endedAt = t + duration();
      draft.startedAt = t;
    } else draft.endedAt = t;
    onChange();
  };
  const save = () => {
    if (!(duration() > 0) || !['edit-start','edit-end','edit-dur'].every(k => document.getElementById(k)?.value)) {
      toast('Enter a valid start and a later end time'); return;
    }
    if (original?.exercises.some(e => !S.exercises.has(e.exerciseId))) { toast('Missing exercise. Restore it before editing.'); return; }
    const exercises = editedTimes(original, draftEntries(draft, S.settings, S.exercises), draft.startedAt);
    if (!exercises.length) { toast(tr('Keep at least one complete set')); return; }
    const savedIds = new Set(exercises.flatMap(e => e.sets.map(s => s.id)));
    const prior = new Set(original?.exercises.flatMap(e => e.sets.map(s => s.id)));
    if (draft.exercises.some(e => e.sets.some(s => !savedIds.has(s.id) && (prior.has(s.id) || [s.w,s.r,s.d,s.t,s.rpe].some(Boolean))))) {
      toast('Complete or remove unfinished sets before saving'); return;
    }
    if (paired && draft.sync) saveWorkout({
      ...paired, startedAt: draft.startedAt, endedAt: draft.endedAt,
      exercises: editedTimes(paired, paired.exercises, draft.startedAt),
    });
    saveWorkout({
      ...original,
      id: draft.id,
      profileId: draft.profileId,
      ...(draft.duoGroupId ? { duoGroupId: draft.duoGroupId } : {}),
      name: draft.name.trim() || tr('Workout'),
      notes: draft.notes.trim(),
      startedAt: draft.startedAt,
      endedAt: draft.endedAt,
      templateId: draft.templateId,
      exercises,
      ...(draft.source ? { source: draft.source } : {}),
    });
    applyExercisePatches(draft);
    dirty.current = false;
    toast(tr('Workout saved'));
    pop();
  };
  const cancel = async () => {
    if (dirty.current) {
      const ok = await confirmDialog({ title: tr('Discard changes?'), ok: tr('Discard'), cancel: tr('Keep editing'), destructive: true });
      if (!ok) return;
    }
    pop();
  };
  const header = html`<div class="stack" style="gap:10px;margin-top:8px">
    <${ProfileBadge} id=${draft.profileId} small />
    <input class="wo-name" value=${draft.name} aria-label=${tr('Workout name')} onInput=${(e) => { draft.name = e.target.value; dirty.current = true; }} />
    <div class="log-dates">
      <label>Start<input id="edit-start" class="input" type="datetime-local" step="1" value=${local(draft.startedAt)}
        onChange=${e => changeDate(e,true)} /></label>
      <label>End<input id="edit-end" class="input" type="datetime-local" step="1" value=${local(draft.endedAt)}
        onChange=${e => changeDate(e,false)} /></label>
      <label>Duration (minutes)<input id="edit-dur" class="input" inputmode="decimal"
        value=${Number((duration()/60000).toFixed(4))}
        onChange=${e => {
          const mins = Number(e.target.value.replace(',', '.'));
          if (!(mins > 0 && Number.isFinite(mins)) || !Number.isFinite(new Date(draft.startedAt + mins * 60000).getTime())) { e.target.value = ''; return; }
          draft.endedAt = draft.startedAt + Math.round(mins * 60)*1000;
          onChange();
        }} /></label>
      ${paired && html`<label class="pair-check"><input type="checkbox" checked=${draft.sync} onChange=${e=>{draft.sync=e.target.checked;onChange();}} /> Apply these times to ${profileLabel(profileOfRecord(paired))} too</label>
        <p class="footnote">Sets and notes only change for ${profileLabel(draft.profileId)}.</p>`}
    </div>
    <textarea class="textarea" placeholder=${tr('Workout note')} value=${draft.notes} style="min-height:48px"
      onInput=${(e) => { draft.notes = e.target.value; dirty.current = true; }}></textarea>
  </div>`;
  return html`<${Screen} nav=${{
    title: id ? tr('Edit workout') : 'Log past workout',
    left: html`<button class="nav-btn" onClick=${cancel}>${tr('Cancel')}</button>`,
    right: html`<button class="nav-btn strong" id="edit-save" onClick=${save}>${tr('Save')}</button>`,
  }}>
    <${WorkoutEditor} draft=${draft} mode="edit" profileId=${draft.profileId} onChange=${onChange} header=${header}
      before=${draft.startedAt} excludeWorkoutId=${draft.id} />
    <p class="footnote">Blank new sets are ignored.</p>
  <//>`;
}

// helpers used by the profile screen (strictly per profile)
export function weeklyCounts(weeks = 12, profileId = S.activeProfile) {
  const ws = S.settings.weekStart;
  const thisWeek = startOfWeek(Date.now(), ws);
  const list = workoutsFor(profileId);
  const out = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = addDays(thisWeek, -7 * i);
    const end = addDays(start, 7);
    const n = list.filter((w) => w.startedAt >= start && w.startedAt < end).length;
    out.push({ start, value: n });
  }
  return out;
}
export function weekStreak(profileId = S.activeProfile) {
  const ws = S.settings.weekStart;
  const goal = S.settings.weeklyGoal || 1;
  const list = workoutsFor(profileId);
  let week = startOfWeek(Date.now(), ws);
  const count = (s) => list.filter((w) => w.startedAt >= s && w.startedAt < addDays(s, 7)).length;
  let streak = 0;
  if (count(week) >= goal) streak++;
  week = addDays(week, -7);
  while (count(week) >= goal && streak < 520) { streak++; week = addDays(week, -7); }
  return streak;
}
export { DAY, fmtNum, wUnit, exName, Seg };

// Exercise picker and the create/edit exercise form.
import { tr } from './i18n.js';
import { html, useState, useMemo, useRef, useEffect, useLayoutEffect } from './lib.js';
import { Icon } from './icons.js';
import {
  S, getProfile, profileLabel, exerciseList, allSessions, allSessionsAllProfiles, workoutsFor, addExercise, updateExercise, findExerciseByName,
} from './store.js';
import { loggedFields } from './calc.js';
import {
  BODY_PARTS, BODY_PART_LABEL, CATEGORIES, CATEGORY_LABEL,
} from './seed.js';
import { NavBar, openScreenModal, toast, confirmDialog, useBackDismiss, useLeaveGuard } from './ui.js';
import { plural } from './util.js';
import { filterExercises, recentExercises, toggleSelection } from './core/catalog.js';

// The library and picker share search behavior and the same visible result count.
export function ExerciseFilters({ id, q, setQ, part, setPart, count }) {
  const input = useRef();
  const parts = useRef();
  const choose = (value, button) => {
    setPart(value);
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  useLayoutEffect(() => {
    if (part === 'all') parts.current.scrollLeft = 0;
  }, [part]);
  return html`<div class="exercise-filters">
    <div class="search"><${Icon} name="search" />
      <input ref=${input} type="search" id=${id} placeholder="Search exercises" aria-label="Search exercises"
        value=${q} autocomplete="off" autocorrect="off" spellcheck=${false} onInput=${e => setQ(e.target.value)} />
      ${q && html`<button onClick=${() => { setQ(''); input.current.focus(); }} aria-label="Clear search"><${Icon} name="x" /></button>`}
      <span role="status" class="match-count" aria-atomic="true">${count}<span class="sr-only"> ${count === 1 ? 'exercise' : 'exercises'} found</span></span>
    </div>
    <div class="part-filter" role="group" aria-label="Body part">
      <button class=${'chip' + (part === 'all' ? ' on' : '')} aria-pressed=${part === 'all'} onClick=${() => setPart('all')}>All</button>
      <div class="chips" ref=${parts}>
        ${BODY_PARTS.map(b => html`<button key=${b.id} class=${'chip' + (part === b.id ? ' on' : '')}
          aria-pressed=${part === b.id} onClick=${e => choose(b.id, e.currentTarget)}>${b.label}</button>`)}
      </div>
    </div>
  </div>`;
}

export function NoExercises({ q, reset, create }) {
  return html`<div class="empty exercise-empty">
    <${Icon} name="search" />
    <h3>${q.trim() ? tr('No match for “{q}”', { q: q.trim() }) : 'No exercises in this group'}</h3>
    <button class="btn btn-tinted" onClick=${reset}>Clear filters</button>
    <button class="btn btn-ghost" onClick=${create}><${Icon} name="plus" />New exercise</button>
  </div>`;
}

const formats = { wr: 'Weight × reps', wt: 'Weight + time', r: 'Reps', dt: 'Distance + time', t: 'Time' };
export function exerciseSubtitle(ex) {
  const fields = loggedFields(ex.category).join('');
  const format = ex.category === 'assisted_bw' ? 'Assistance × reps'
    : ex.category === 'weighted_bw' ? 'Added weight × reps' : formats[fields];
  return (BODY_PART_LABEL[ex.bodyPart] || tr('Other')) + ' · ' + format;
}

function ExerciseRow({ ex, multi, position, onClick, count }) {
  return html`<button class=${'picker-row' + (position ? ' on' : '')} onClick=${onClick} aria-pressed=${multi ? !!position : undefined}>
    <div class="cell-main">
      <div class="cell-title">${ex.name}</div>
      <div class="cell-sub">${exerciseSubtitle(ex)}${count ? ` · ${count}×` : ''}</div>
    </div>
    ${multi ? html`<span class="pick-index">${position || html`<${Icon} name="plus" size=${18} />`}</span>`
      : html`<span class="chev"><${Icon} name="chevronRight" /></span>`}
  </button>`;
}

function SelectionBar({ ids, remove, add }) {
  const [open, setOpen] = useState(false);
  useBackDismiss(open, () => setOpen(false));
  return html`<div class="bottom-bar selection-bar">
    ${open && html`<ol id="selection-review" aria-label="Selected exercises">
      ${ids.map((id, i) => {
        const name = S.exercises.get(id).name;
        return html`<li key=${id}>
          <span class="pick-index" aria-hidden="true">${i + 1}</span><span>${name}</span>
          <button class="icon-btn" aria-label=${'Remove ' + name} onClick=${() => remove(id)}><${Icon} name="x" size=${18} /></button>
        </li>`;
      })}
    </ol>`}
    <div class="selection-actions">
      <button class="btn btn-tinted" aria-expanded=${open} aria-controls=${open ? 'selection-review' : undefined}
        onClick=${() => setOpen(!open)}>${open ? 'Hide' : 'Review'}<${Icon} name="chevronDown" size=${16} /></button>
      <button class="btn btn-primary btn-lg" id="picker-add" onClick=${add}>${tr('Add {n}', { n: plural(ids.length, 'exercise') })}</button>
    </div>
  </div>`;
}

/** Resolves to an ordered array (multi), one ID, or undefined on cancel. */
export function pickExercises({ multi = true, title = tr('Add exercises'), target } = {}) {
  const profileId = target && target !== 'both' ? target : S.activeProfile;
  return openScreenModal(close => html`<${Picker} multi=${multi} title=${title} profileId=${profileId} target=${target} close=${close} />`);
}

function Picker({ multi, title, profileId, target, close }) {
  const [q, setQ] = useState('');
  const [part, setPart] = useState('all');
  const [sel, setSel] = useState([]);
  const scroll = useRef();
  useLayoutEffect(() => { scroll.current.scrollTop = 0; }, [q, part]);
  const sessions = allSessions(undefined, profileId);
  const filtered = !!q.trim() || part !== 'all';
  const list = useMemo(() => filterExercises(exerciseList(), q, part), [q, part, S.v.exercises]);
  const recent = filtered ? [] : recentExercises(workoutsFor(profileId), S.exercises);
  const toggle = id => {
    if (!multi) { close(id); return; }
    setSel(ids => toggleSelection(ids, id));
  };
  const create = async () => {
    const ex = await editExercise(null, { name: q.trim() });
    if (!ex) return;
    toggle(ex.id);
    setQ('');
  };

  const groups = [];
  for (const ex of list) {
    const letter = filtered ? '' : (/[a-z]/i.test(ex.name[0]) ? ex.name[0].toUpperCase() : '#');
    if (groups.at(-1)?.label !== letter) groups.push({ label: letter, items: [] });
    groups.at(-1).items.push(ex);
  }
  if (recent.length) groups.unshift({ label: target === 'both' ? 'Recent for ' + profileLabel(profileId) : tr('Recent'), items: recent });
  const heading = target ? html`${title}<small class="pick-target">
    ${target === 'both' ? 'For both' : html`<span class="profile-dot" style=${{ '--user-color': getProfile(target).color }}></span>For ${profileLabel(target)}`}
  </small>` : title;
  return html`
    <${NavBar} title=${heading} solid
      left=${html`<button class="nav-btn" onClick=${() => close(undefined)}>${tr('Cancel')}</button>`}
      right=${html`<button class="nav-btn" onClick=${create} aria-label=${tr('New exercise')}>${tr('New')}</button>`} />
    <div class="scroll" ref=${scroll}><div class="page">
      <div class="sticky-top">
        <${ExerciseFilters} id="picker-search" q=${q} setQ=${setQ} part=${part} setPart=${setPart} count=${list.length} />
      </div>
      ${groups.map(g => html`<div key=${g.label}>
        ${g.label && html`<div class="letter-head">${g.label}</div>`}
        <div class="group">${g.items.map(ex => html`<${ExerciseRow} key=${ex.id} ex=${ex} multi=${multi}
          position=${sel.indexOf(ex.id) + 1} count=${sessions.get(ex.id)?.length} onClick=${() => toggle(ex.id)} />`)}</div>
      </div>`)}
      ${!list.length && html`<${NoExercises} q=${q} reset=${() => { setQ(''); setPart('all'); }} create=${create} />`}
    </div></div>
    ${multi && (sel.length
      ? html`<${SelectionBar} ids=${sel} remove=${toggle} add=${() => close(sel)} />`
      : html`<div class="bottom-bar"><button class="btn btn-block btn-lg" id="picker-add" disabled>Select exercises</button></div>`)}`;
}

/** Create (ex = null) or edit an exercise. Resolves to the saved exercise or undefined. */
export function editExercise(ex, preset = {}) {
  return openScreenModal((close, key) => html`<${ExerciseForm} ex=${ex} preset=${preset} close=${close} navKey=${key} />`);
}

import {mapping} from './core/muscles.js';
import {MusclePicker} from './screens/muscles.js';
function ExerciseForm({ ex, preset, close, navKey }) {
  const [muscles,change]=useState(()=>mapping(ex));
  const [increment,step]=useState(ex?.increment||2.5);
  const [name, setName] = useState(ex?.name || preset.name || '');
  const [category, setCategory] = useState(ex?.category || preset.category || 'machine');
  const [bodyPart, setBodyPart] = useState(ex?.bodyPart || preset.bodyPart || 'chest');
  const [notes, setNotes] = useState(ex?.notes || '');
  const fields = JSON.stringify([name, category, bodyPart, notes, increment, muscles]);
  const initial = useRef(fields);
  useLeaveGuard(navKey, () => fields !== initial.current);
  const ref = useRef();
  useEffect(() => { if (!ex) setTimeout(() => ref.current?.focus(), 250); }, []);
  const save = async () => {
    const n = name.trim();
    if (!n) { toast(tr('Give the exercise a name')); return; }
    const dupe = findExerciseByName(n);
    if (dupe && dupe.id !== ex?.id) { toast(tr('“{name}” already exists', { name: dupe.name })); return; }
    if (ex && category !== ex.category && S.active?.exercises.some(e=>e.exerciseId === ex.id)) {
      toast('Finish the active workout before changing this exercise type.');
      return;
    }
    const used = ex ? allSessionsAllProfiles(ex.id).length : 0;
    if (ex && used && category !== ex.category) {
      const same = loggedFields(category).join() === loggedFields(ex.category).join();
      const ok = await confirmDialog({
        title: tr('Change what you log?'),
        message: same
          ? tr('“{name}” is in {n}. Their sets stay as they are, but records and volume are worked out the new way.', { name: ex.name, n: plural(used, 'workout') })
          : 'Your old sets keep their original format.',
        ok: tr('Change'), destructive: !same,
      });
      if (!ok) return;
    }
    if (ex) {
      updateExercise(ex.id, { name: n, category, bodyPart, notes, muscles, increment:+increment||2.5 });
      close(S.exercises.get(ex.id));
    } else {
      close(addExercise({ name: n, category, bodyPart, notes, muscles, increment:+increment||2.5 }));
    }
  };
  return html`
    <${NavBar} title=${ex ? tr('Edit exercise') : tr('New exercise')} solid
      left=${html`<button class="nav-btn" onClick=${() => close(undefined)}>${tr('Cancel')}</button>`}
      right=${html`<button class="nav-btn strong" id="exercise-save" onClick=${save}>${tr('Save')}</button>`} />
    <div class="scroll"><div class="page stack" style="padding-top:16px">
      <div class="field"><label for="ex-name">${tr('Name')}</label>
        <input ref=${ref} id="ex-name" class="input" value=${name} placeholder=${tr('e.g. Incline Row (Dumbbell)')}
          onInput=${(e) => setName(e.target.value)} autocomplete="off" /></div>
      <div class="field"><label for="ex-cat">${tr('What you log')}</label>
        <select id="ex-cat" class="select" value=${category} onChange=${(e) => setCategory(e.target.value)}>
          ${CATEGORIES.map((c) => html`<option value=${c.id}>${c.label}</option>`)}
        </select></div>
      <div class="field"><label for="ex-part">${tr('Body part')}</label>
        <select id="ex-part" class="select" value=${bodyPart} onChange=${(e) => setBodyPart(e.target.value)}>
          ${BODY_PARTS.map((c) => html`<option value=${c.id}>${c.label}</option>`)}
        </select></div>
      <div class="field"><label for="ex-notes">${tr('Notes')}</label>
        <textarea id="ex-notes" class="textarea" value=${notes} placeholder=${tr('Setup, cues, seat height…')}
          onInput=${(e) => setNotes(e.target.value)}></textarea></div>
      <p class="footnote">${tr(CATEGORY_HELP[category])}</p>
      ${loggedFields(category).includes('w')&&html`<label>Swipe increment (${S.settings.unit})
        <select class="select" onChange=${e=>step(+e.target.value)}>${[0.25,.5,1,1.25,2,2.5,5,10].map(x=>html`<option selected=${x===increment} value=${x}>${x}</option>`)}</select></label>`}
      <${MusclePicker} map=${muscles} change=${change}/>
    </div></div>`;
}

const CATEGORY_HELP = {
  barbell: 'Weight × reps. Gets the plate calculator and warm-up sets.',
  dumbbell: 'Weight × reps. Enter the weight of one dumbbell.',
  machine: 'Weight × reps for machines, cables, kettlebells and anything else with a load.',
  weighted_bw: 'Extra weight × reps (belt, vest). Leave the weight at 0 for plain bodyweight.',
  assisted_bw: 'Assistance weight × reps. Less assistance means progress.',
  reps: 'Reps only, e.g. push-ups or pull-ups.',
  cardio: 'Distance and time, with pace.',
  weight_time: 'Weight and duration, e.g. a loaded hold or farmer’s walk.',
  duration: 'Time only, e.g. planks.',
};
export { CATEGORY_LABEL };

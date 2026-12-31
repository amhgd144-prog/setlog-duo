// Workout tab: Solo / Duo quick start, shared templates, template editor.
import { html, useState, useRef, useMemo } from '../lib.js';
import { Icon } from '../icons.js';
import {
  S, useStore, setSetting, getTemplate, saveTemplate, deleteTemplate, copyTemplate, templateFolders, getWorkout,
  addFolder, importTemplateFolder, renameFolder, removeFolder, setTemplateArchived, removeUnfiledCopies, undoRemoveCopies,
  suggestTemplate, applyExercisePatches,
  workoutsFor, profileLabel, isDuoActive, countActiveProgress,
} from '../store.js';
import { EXAMPLE_TEMPLATES } from '../seed.js';
import { WorkoutEditor } from '../editor.js';
import { BackupReminder } from '../backup-reminder.js';
import { beginWorkout } from '../sheet.js';
import { TemplateMap } from '../anatomy.js';
import { plannedEngagement } from '../core/muscles.js';
import { templateOverview, matchingFiledPlans, unusedUnfiledCopies } from '../core/templates.js';
import { entryToDraft, draftEntries, remapSupersets } from '../core/drafts.js';
import {
  Screen, openScreenModal, NavBar, actionSheet, confirmDialog, toast, push, pop, useForce, promptDialog,
  closeAllModals, setTab, useLeaveGuard, openSheet, Seg, ProfileSwitcher, ProfileBadge,
} from '../ui.js';
import {
  relDay, relDayLower, fmtClock, uid, fmt, plural, isIOS, isStandalone,
} from '../util.js';
import { tr, getLang } from '../i18n.js';
import {
  shareText, saveFile, pickFile, folderShareLink, parseSharedFolder, templateShareText, parseSharedTemplate, addSharedTemplate,
} from '../io.js';
import { setText } from '../format.js';
import { usesWeight } from '../calc.js';

function lastUsed(t, profileId = S.activeProfile) {
  for (const w of workoutsFor(profileId)) if (w.templateId === t.id) return w.startedAt;
  return S.settings.duoEnabled && profileId === 'p1' ? (t.lastUsedAt || 0) : 0;
}

function TemplateSummary({ t, when }) {
  const { names, more, sets } = templateOverview(t.exercises, S.exercises);
  // Draft edits also notify WorkoutTab. Only redraw the figures for catalog or template changes.
  const map = useMemo(() => html`<${TemplateMap} values=${plannedEngagement(t.exercises, S.exercises)} />`,
    [t, S.v.templates, S.v.exercises]);
  return html`${map}
    <span class="tpl-copy">
      <span class="name">${t.name}</span>
      <span class="lines">${names.join(', ') || tr('No exercises')}${more > 0 && ', ' + tr('+ {n} more', { n: more })}</span>
      ${when}
    </span>
    <span class="tpl-total">${plural(sets, 'set')}<${Icon} name="chevronRight" size=${16} /></span>`;
}

function TemplateCard({ t, onOpen, onMenu }) {
  const at = t.example ? 0 : lastUsed(t);
  const when = !t.example && html`<span class="when"><${Icon} name="clock" />${at ? relDay(at) : tr('Not done yet')}</span>`;
  return html`<div class="tpl-card-wrap">
    <button class="tpl-card" onClick=${onOpen}><${TemplateSummary} t=${t} when=${when} /></button>
    ${onMenu && html`<button class="tpl-more" onClick=${onMenu} aria-label=${tr('Options for {name}', { name: t.name })}><${Icon} name="more" /></button>`}
  </div>`;
}

// ---------- template actions ----------
async function moveToFolder(t) {
  const folders = templateFolders();
  const f = await actionSheet({
    title: tr('Move to folder'),
    actions: [{ label: tr('No folder'), value: '__none', checked: !t.folder },
      ...folders.map((x) => ({ label: x, value: x, checked: t.folder === x })),
      { label: tr('New folder…'), value: '__new' }],
  });
  if (!f) return;
  let folder = f;
  if (f === '__none') folder = '';
  if (f === '__new') {
    folder = ((await promptDialog({ title: tr('New folder'), placeholder: tr('e.g. Upper / Lower'), ok: tr('Create') })) || '').trim();
    if (!folder) return;
  }
  t.folder = folder;
  saveTemplate(t);
}

export async function shareTemplate(t) {
  const r = await shareText(templateShareText(t), t.name);
  if (r === 'copied') toast(tr('Template link copied'));
  else if (r === 'failed') toast(tr('Couldn’t share the template'));
}

export async function templateMenu(t) {
  const c = await actionSheet({
    title: t.name,
    actions: [
      { label: tr('Edit template'), value: 'edit', icon: 'edit' },
      { label: tr('Rename'), value: 'rename', icon: 'edit' },
      { label: tr('Duplicate'), value: 'dup', icon: 'copy' },
      { label: tr('Move to folder'), value: 'folder', icon: 'folder' },
      { label: t.archived ? tr('Unarchive') : tr('Archive'), value: 'archive', icon: 'archive' },
      { label: tr('Share'), value: 'share', icon: 'share' },
      { label: tr('Delete template'), value: 'delete', destructive: true, icon: 'trash' },
    ],
  });
  if (c === 'edit') { closeAllModals(); push('template-edit', { id: t.id }); }
  if (c === 'rename') {
    const v = await promptDialog({ title: tr('Rename template'), value: t.name });
    if (v && v.trim()) { t.name = v.trim(); saveTemplate(t); }
  }
  if (c === 'dup') { copyTemplate(t, { name: tr('{name} (copy)', { name: t.name }) }); toast(tr('Template duplicated')); }
  if (c === 'folder') await moveToFolder(t);
  if (c === 'archive') {
    const archived = !t.archived;
    setTemplateArchived(t.id, archived);
    toast(archived ? tr('“{name}” archived', { name: t.name }) : tr('“{name}” is back in your templates', { name: t.name }), archived
      ? { action: { label: tr('Undo'), fn: () => setTemplateArchived(t.id, false) } } : {});
  }
  if (c === 'share') await shareTemplate(t);
  if (c === 'delete') {
    const ok = await confirmDialog({ title: tr('Delete “{name}”?', { name: t.name }), message: tr('Past workouts stay in your history.'), ok: tr('Delete'), destructive: true });
    if (ok) { deleteTemplate(t.id); toast(tr('Template deleted')); return 'deleted'; }
  }
  return c;
}

function folderPreview(templates) {
  return html`<div class="folder-preview">
    ${templates.map(t => html`<div>
      <strong>${t.name}</strong>
      <div class="small muted">${plural(t.exercises.length, 'exercise')}</div>
    </div>`)}
  </div>`;
}

async function shareFolder(name, list) {
  try {
    const link = await folderShareLink(name, list);
    if (!link) { toast('Could not share this folder. Check its size and exercises.'); return; }
    // Leave room for a message in apps with short text limits.
    const file = link.length > 3500;
    const ok = await confirmDialog({
      title: `Share "${name}"?`,
      message: `${plural(list.length, 'template')} with notes and targets. `
        + (file ? 'This plan is large, so it will be sent as one text file.' : 'Anyone with the link can read the plan.'),
      extra: folderPreview(list),
      ok: file ? 'Share file' : 'Share link',
    });
    if (!ok) return;
    const result = file
      ? await saveFile('Setlog-folder.txt', link, 'text/plain')
      : await shareText(link, name);
    if (result === 'copied') toast('Folder link copied');
    if (result === 'downloaded') toast('Folder downloaded. Send Setlog-folder.txt.');
    if (result === 'failed') toast('Could not share the folder');
  } catch { toast('Could not share the folder'); }
}

async function confirmRemoveCopies(copies) {
  const ok = await confirmDialog({
    title: 'Remove unused copies?',
    message: 'Only the listed copies in My templates will be deleted. Each has an identical plan in a folder and no linked workouts. Your folders and history stay unchanged.',
    extra: folderPreview(copies),
    ok: 'Remove', destructive: true,
  });
  if (!ok) return;
  try {
    await removeUnfiledCopies(copies);
    toast(plural(copies.length, 'template') + ' removed', {
      action: { label: tr('Undo'), fn: () => undoRemoveCopies(copies).catch(() => toast('Could not restore templates')) },
    });
  } catch { toast('Could not remove copies. Nothing was deleted.'); }
}

async function folderMenu(name, list, archivedCount) {
  const count = list.length + archivedCount;
  const c = await actionSheet({
    title: name,
    actions: [
      list.length > 0 && { label: 'Share folder', value: 'share', icon: 'share' },
      { label: tr('Rename folder'), value: 'rename', icon: 'edit' },
      { label: tr('Remove folder'), value: 'remove', destructive: true, icon: 'trash' },
    ],
  });
  if (c === 'share') await shareFolder(name, list);
  if (c === 'rename') {
    const v = await promptDialog({ title: tr('Rename folder'), value: name });
    if (v && v.trim() && v.trim() !== name) {
      if (templateFolders().includes(v.trim())) { toast(tr('A folder with that name already exists')); return; }
      renameFolder(name, v.trim());
    }
  }
  if (c === 'remove') {
    const ok = !count || await confirmDialog({
      title: tr('Remove “{name}”?', { name }),
      message: count === 1 ? tr('Its template moves to My templates. Nothing is deleted.') : tr('Its {n} templates move to My templates. Nothing is deleted.', { n: count }),
      ok: tr('Remove folder'),
    });
    if (ok) removeFolder(name);
  }
}

async function newFolder() {
  const v = ((await promptDialog({ title: tr('New folder'), placeholder: tr('e.g. Upper / Lower'), ok: tr('Create') })) || '').trim();
  if (!v) return;
  if (!addFolder(v)) { toast(tr('A folder with that name already exists')); return; }
  toast(tr('Folder “{name}” created — use ⋯ → Move to folder on a template', { name: v }));
}

async function templatesMenu() {
  const sort = S.settings.templateSort || 'name';
  const showExamples = S.settings.showExamples !== false;
  const c = await actionSheet({
    title: tr('Templates'),
    actions: [
      { label: tr('Sort by name'), value: 'sort-name', checked: sort === 'name' },
      { label: tr('Sort by last used'), value: 'sort-recent', checked: sort === 'recent' },
      { label: tr('New folder'), value: 'folder', icon: 'folder' },
      { label: 'Add shared template or folder', value: 'shared', icon: 'download' },
      { label: showExamples ? tr('Hide examples') : tr('Show examples'), value: 'examples', icon: 'list' },
    ],
  });
  if (c === 'sort-name') setSetting('templateSort', 'name');
  if (c === 'sort-recent') setSetting('templateSort', 'recent');
  if (c === 'folder') await newFolder();
  if (c === 'examples') setSetting('showExamples', !showExamples);
  if (c === 'shared') {
    const file = Symbol('folder file');
    const v = await promptDialog({
      title: 'Add shared template or folder', message: 'Paste the link someone sent you.',
      placeholder: 'https://…', multiline: true, ok: 'Preview',
      alternate: { label: 'Open folder file', value: file },
    });
    if (v === null) return;
    if (v === file) {
      const picked = await pickFile('.txt,text/plain', 2 * 1024 * 1024);
      if (picked?.text.includes('#folder=')) await offerSharedLink(picked.text);
      else if (picked) toast('Choose a Setlog folder file');
    } else await offerSharedLink(v);
  }
}

export async function offerSharedLink(text) {
  if (!text.includes('#folder=')) {
    if (!await offerSharedTemplate(text)) toast('Invalid template or folder link');
    return;
  }
  const folder = await parseSharedFolder(text);
  if (!folder) { toast('Invalid or incomplete folder link'); return; }
  const { name, templates, newExercises } = folder;
  const matches = matchingFiledPlans(templates, S.templates).length;
  const ok = await confirmDialog({
    title: `Add "${name}"?`,
    message: `${plural(templates.length, 'template')} in a new folder.`
      + (matches ? ` You already have ${matches} of ${templates.length} in your folders. Adding this folder creates separate copies.` : '')
      + (newExercises.length ? ` Setlog will also create ${plural(newExercises.length, 'exercise')}.` : ''),
    extra: html`${folderPreview(templates)}
      ${isIOS() && !isStandalone() && html`<p class="small">Using Setlog from your Home Screen? Paste the link there under Templates to save it in the app.</p>`}`,
    ok: 'Add folder',
  });
  if (!ok) return;
  try { await importTemplateFolder(folder); }
  catch { toast('Could not save the folder. Nothing was added.'); return; }
  setTab('workout');
  toast(`Added "${name}"`);
}

async function offerSharedTemplate(text) {
  const p = parseSharedTemplate(text);
  if (!p) return false;
  const inBrowserOnIOS = isIOS() && !isStandalone();
  const ok = await confirmDialog({
    title: tr('Add “{name}”?', { name: p.name }),
    message: tr('A template with {n}.', { n: plural(p.exercises.length, 'exercise') })
      + (p.newExercises.length ? ` ${tr('These exercises are new to you and will be created: {list}.', { list: p.newExercises.join(', ') })}` : ''),
    extra: inBrowserOnIOS ? html`<p class="small">${tr('Using Setlog from your Home Screen? It keeps its own data, so copy the link and add it there with Templates ⋯ → Add shared template.')}</p>` : null,
    ok: tr('Add template'),
  });
  if (!ok) return true;
  const t = addSharedTemplate(p);
  setTab('workout');
  toast(tr('“{name}” added to your templates', { name: t.name }));
  return true;
}

function suggestWhy(why) {
  if (why.kind === 'weekday') {
    const d = new Date();
    d.setDate(d.getDate() + ((why.day - d.getDay() + 7) % 7));
    const day = d.toLocaleDateString(getLang() === 'de' ? 'de-DE' : 'en-US', { weekday: 'long' });
    return tr('Usually on {days}', { days: getLang() === 'de' ? `${day.toLowerCase()}s` : `${day}s` });
  }
  if (why.kind === 'after') return tr('Usually after {name}', { name: why.name });
  return tr('Last done {when}', { when: relDayLower(why.at) });
}

function sortTemplates(list) {
  const byName = (a, b) => a.name.localeCompare(b.name);
  if ((S.settings.templateSort || 'name') !== 'recent') return list.sort(byName);
  return list.sort((a, b) => (lastUsed(b) - lastUsed(a)) || byName(a, b));
}

export function WorkoutTab() {
  useStore('templates', 'active', 'exercises', 'workouts', 'settings', 'meta', 'profiles', 'profile', 'activeProfile');
  const [closed, setClosed] = useState({ __archived: true });
  const [selectedMode, setStartMode] = useState('solo');
  const startMode = S.settings.duoEnabled ? selectedMode : 'solo';
  const toggle = (f) => setClosed({ ...closed, [f]: !closed[f] });
  const showExamples = S.settings.showExamples !== false;
  const hideExamples = () => {
    setSetting('showExamples', false);
    toast(tr('Examples hidden — turn them back on in Settings'), { action: { label: tr('Undo'), fn: () => setSetting('showExamples', true) } });
  };
  const live = S.templates.filter((t) => !t.archived);
  const copies = useMemo(() => live.some(t => !t.folder) && live.some(t => t.folder)
    ? unusedUnfiledCopies(S.templates, S.workouts, S.active) : [],
    [S.v.templates, S.v.workouts, S.active?.templateId]);
  const archived = sortTemplates(S.templates.filter((t) => t.archived));
  const folders = new Map();
  for (const f of templateFolders()) folders.set(f, []);
  for (const t of sortTemplates(live)) {
    const f = t.folder || '';
    if (!folders.has(f)) folders.set(f, []);
    folders.get(f).push(t);
  }
  const order = [...folders.keys()].sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
  const archivedIn = (f) => archived.filter((t) => (t.folder || '') === f).length;
  const a = S.active;
  const duoMode = startMode === 'duo';
  const sugPid = duoMode ? 'p1' : S.activeProfile;
  const sug = a ? null : suggestTemplate(Date.now(), sugPid);
  const grid = (list) => html`<div class="tpl-grid">${list.map((t) => html`<${TemplateCard} key=${t.id} t=${t}
    onOpen=${() => previewTemplate(t, startMode)} onMenu=${() => templateMenu(t)} />`)}</div>`;

  const newTemplate = () => push('template-edit', {});
  return html`<${Screen} large=${tr('Workout')} variant="journal-home">
    ${a ? html`<div class="start-card">
      <div class="row">
        <span style="width:8px;height:8px;border-radius:50%;background:var(--done);flex:none"></span>
        <strong class="grow ellipsis">${a.name}${isDuoActive(a) ? ` · ${tr('Duo')}` : ''}</strong>
        <span class="muted small">${tr('since {time}', { time: fmt.time(a.startedAt) })}</span>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:6px">
        ${isDuoActive(a)
          ? html`<${ProfileBadge} id="p1" small /><${ProfileBadge} id="p2" small />`
          : html`<${ProfileBadge} id=${a.profileId || 'p1'} small />`}
      </div>
      ${S.recoveredAt && html`<div class="small">
        <strong>Workout recovered</strong> · Saved ${fmt.time(S.recoveredAt)}
        ${Object.entries(countActiveProgress(a).byProfile).map(([pid, c]) =>
          html`<div>${profileLabel(pid)} · ${plural(c.done, 'set')} completed</div>`)}
      </div>`}
      ${S.draftWarning && html`<p role="alert">${S.draftWarning}</p>`}
      <button class="btn btn-done btn-block btn-lg" id="resume-workout" onClick=${openSheet}><${Icon} name="play" />${tr('Resume workout')}</button>
    </div>` : html`<div class="start-card">
      ${S.settings.duoEnabled && html`<${Seg} id="start-mode" value=${startMode} onChange=${setStartMode}
        options=${[{ value: 'solo', label: tr('Solo') }, { value: 'duo', label: tr('Duo') }]} />`}
      ${duoMode
        ? html`<div class="start-pair"><${ProfileBadge} id="p1" /><${ProfileBadge} id="p2" /></div>`
        : html`<${ProfileSwitcher} compact />`}
      ${sug && html`<div class="suggest">
        <div class="suggest-label">${tr('Suggested')}</div>
        <button class="btn btn-primary btn-block btn-lg" id="start-suggested"
          onClick=${() => beginWorkout({ template: sug.template, mode: startMode, profileId: S.activeProfile })}>
          <${Icon} name="play" /><span class="ellipsis">${tr('Start {name}', { name: sug.template.name })}</span></button>
        <div class="suggest-why">${suggestWhy(sug.why)}</div>
      </div>`}
      <button class=${'btn btn-block btn-lg ' + (sug ? 'btn-tinted' : 'btn-primary')} id="start-empty"
        onClick=${() => beginWorkout({ mode: startMode, profileId: S.activeProfile })}>
        <${Icon} name="plus" />${tr('Start an empty workout')}</button>
    </div>`}

    ${!a && html`<${BackupReminder} />`}
    <div class="section"><h2>${tr('Templates')}</h2>
      <div class="row" style="gap:6px">
        <button class="btn btn-tinted btn-sm" id="new-template" aria-label="New template" onClick=${newTemplate}><${Icon} name="plus" size=${18} /></button>
        <button class="btn btn-tinted btn-sm icon-only" id="new-folder" onClick=${newFolder} aria-label=${tr('New folder')}><${Icon} name="folder" size=${18} /></button>
        <button class="btn btn-tinted btn-sm icon-only" id="templates-menu" onClick=${templatesMenu} aria-label=${tr('Template options')}><${Icon} name="more" size=${18} /></button>
      </div></div>
    ${(live.length > 0 || archived.length > 0 || showExamples) && html`<p class="tpl-key">Stronger color shows more planned engagement.</p>`}
    ${!live.length && !folders.size && !showExamples && html`<p class="footnote">Tap + to create a template or save a workout from History.</p>`}
    ${order.map((f) => {
      const list = folders.get(f);
      return html`<div key=${'f' + f}>
        ${(f || order.length > 1 || archived.length > 0) && html`<div class="folder-head"><button class=${closed[f] ? 'closed' : ''}
          onClick=${() => toggle(f)}><${Icon} name="chevronDown" />${f || tr('My templates')}
          <span class="muted small">(${list.length})</span></button>
          ${f ? html`<button class="icon-btn accent folder-more" onClick=${() => folderMenu(f, list, archivedIn(f))}
            aria-label=${tr('Options for folder {name}', { name: f })}><${Icon} name="more" /></button>`
            : copies.length > 0 && html`<button class="link-btn" id="remove-copies"
              onClick=${() => confirmRemoveCopies(sortTemplates([...copies]))}>Remove duplicates</button>`}</div>`}
        ${!closed[f] && (list.length ? grid(list) : html`<p class="footnote" style="margin-top:0">${archivedIn(f)
          ? (archivedIn(f) === 1 ? tr('Its template is archived. Find it under Archived below.') : tr('Its {n} templates are archived. Find them under Archived below.', { n: archivedIn(f) }))
          : tr('Empty. Use ⋯ → Move to folder on a template to put it here.')}</p>`)}
      </div>`;
    })}
    ${archived.length > 0 && html`<div>
      <div class="folder-head"><button class=${closed.__archived ? 'closed' : ''} id="archived-head" onClick=${() => toggle('__archived')}>
        <${Icon} name="chevronDown" />${tr('Archived')} <span class="muted small">(${archived.length})</span></button></div>
      ${!closed.__archived && grid(archived)}
    </div>`}

    ${showExamples && html`<div class="section example-heading"><h2>${tr('Examples')}</h2>
        <button class="link-btn" id="hide-examples" style="color:var(--ink-3)" onClick=${hideExamples}>${tr('Hide')}</button></div>
      <div class="tpl-grid">${EXAMPLE_TEMPLATES.map((t) => html`<${TemplateCard} key=${t.id} t=${t} onOpen=${() => previewTemplate(t, startMode)} />`)}</div>`}
  <//>`;
}

export function previewTemplate(t, initialMode = 'solo') {
  return openScreenModal((close) => html`<${TemplatePreview} t=${t} initialMode=${initialMode} close=${close} />`);
}

function TemplatePreview({ t, initialMode, close }) {
  useStore('templates', 'profiles', 'profile', 'activeProfile');
  const [mode, setMode] = useState(S.settings.duoEnabled && initialMode === 'duo' ? 'duo' : 'solo');
  const cur = t.example ? t : getTemplate(t.id);
  if (!cur) { setTimeout(close, 0); return null; }
  const start = () => { close(); beginWorkout({ template: cur, mode, profileId: S.activeProfile }); };
  const menu = async () => {
    const r = await templateMenu(cur);
    if (r === 'deleted') close();
  };
  const saveExample = () => {
    const copy = copyTemplate(cur, { name: cur.name, folder: cur.folder || '' });
    toast(tr('“{name}” added to your templates', { name: copy.name }));
    close();
  };
  const at = cur.example ? 0 : lastUsed(cur);
  const startLabel = !S.settings.duoEnabled ? tr('Start workout') : mode === 'duo'
    ? tr('Start Duo workout')
    : tr('Start Solo ({name})', { name: profileLabel(S.activeProfile) });
  return html`<${NavBar} title=${cur.name} solid
      left=${html`<button class="nav-btn" onClick=${() => close()}>${tr('Close')}</button>`}
      right=${cur.example ? null : html`<button class="nav-btn" onClick=${menu} aria-label=${tr('Template options')}><${Icon} name="more" /></button>`} />
    <div class="scroll"><div class="page stack" style="padding-top:12px">
      <div class="muted small">${cur.example ? `${tr('Example')} · ${cur.folder}` : [cur.archived ? tr('Archived') : '', cur.folder, at ? tr('Last done {when}', { when: relDayLower(at) }) : tr('Not done yet')].filter(Boolean).join(' · ')}</div>
      ${cur.notes && html`<div class="card small ink2">${cur.notes}</div>`}
      <div class="group">${cur.exercises.filter((e) => S.exercises.has(e.exerciseId)).map((e, i) => {
        const ex = S.exercises.get(e.exerciseId);
        const targets = e.sets.map((s) => {
          if (usesWeight(ex.category) && (s.w === undefined || s.w === null) && s.r) return plural(s.r, 'rep');
          return s.w || s.r || s.t || s.d ? setText(s, ex.category, { short: true }) : null;
        }).filter(Boolean);
        return html`<div class="cell" key=${i}>
          <div class="cell-main"><div class="cell-title">${ex.name}</div>
            <div class="cell-sub">${plural(e.sets.length, 'set')}${targets.length ? ' · ' + [...new Set(targets)].join(', ') : ''}${e.restSec ? ` · ${tr('rest {time}', { time: fmtClock(e.restSec) })}` : ''}</div></div>
        </div>`;
      })}</div>
    </div></div>
    <div class="bottom-bar stack" style="gap:8px">
      ${S.settings.duoEnabled && html`<${Seg} value=${mode} onChange=${setMode} options=${[
        { value: 'solo', label: tr('Solo ({name})', { name: profileLabel(S.activeProfile) }) },
        { value: 'duo', label: tr('Duo') },
      ]} />`}
      <button class="btn btn-primary btn-block btn-lg" id="start-template" onClick=${start}><${Icon} name="play" />${startLabel}</button>
      ${cur.example && html`<button class="btn btn-tinted btn-block" onClick=${saveExample}>${tr('Add to my templates')}</button>`}
    </div>`;
}

// ---------- shared template editor ----------
export function TemplateEditScreen({ id = null, fromWorkoutId = null, navKey }) {
  useStore('exercises');
  const force = useForce();
  const dirty = useRef(false);
  useLeaveGuard(navKey, () => dirty.current);
  const [draft] = useState(() => {
    const st = S.settings;
    const src = id ? getTemplate(id) : fromWorkoutId ? getWorkout(fromWorkoutId) : null;
    return {
      kind: 'template',
      id: id || uid(),
      name: src?.name || '',
      folder: (id && src?.folder) || '',
      notes: (id && src?.notes) || '',
      exercises: src ? remapSupersets(src.exercises.filter((e) => S.exercises.has(e.exerciseId))
        .map((e) => entryToDraft({ ...e, notes: id ? e.notes : '' }, st))) : [],
    };
  });
  const onChange = () => { dirty.current = true; force(); };
  const folders = templateFolders();
  const save = () => {
    const name = draft.name.trim();
    if (!name) { toast(tr('Give the template a name')); document.getElementById('tpl-name')?.focus(); return; }
    if (!draft.exercises.length) { toast(tr('Add at least one exercise')); return; }
    const existing = id ? getTemplate(id) : null;
    const t = {
      ...(existing || { createdAt: Date.now() }),
      id: draft.id,
      name,
      folder: draft.folder.trim(),
      notes: draft.notes.trim(),
      exercises: draftEntries(draft, S.settings, S.exercises, { keepEmpty: true }).map((e) => ({
        exerciseId: e.exerciseId, notes: e.notes, supersetId: e.supersetId, restSec: e.restSec, focus: e.focus,
        sets: e.sets.map(({ id: _id, ...rest }) => rest),
      })),
    };
    saveTemplate(t);
    applyExercisePatches(draft);
    dirty.current = false;
    toast(id ? tr('Template saved') : tr('“{name}” created', { name }));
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
    <input class="wo-name" id="tpl-name" placeholder=${tr('Template name')} value=${draft.name} aria-label=${tr('Template name')}
      onInput=${(e) => { draft.name = e.target.value; dirty.current = true; }} />
    <div class="row">
      <input class="input" list="tpl-folders" placeholder=${tr('Folder (optional)')} value=${draft.folder} aria-label=${tr('Folder')}
        onInput=${(e) => { draft.folder = e.target.value; dirty.current = true; }} />
      <datalist id="tpl-folders">${folders.map((f) => html`<option value=${f}></option>`)}</datalist>
    </div>
    <textarea class="textarea" placeholder=${tr('Notes (optional)')} value=${draft.notes} style="min-height:48px"
      onInput=${(e) => { draft.notes = e.target.value; dirty.current = true; }}></textarea>
  </div>`;
  return html`<${Screen} nav=${{
    title: id ? tr('Edit template') : tr('New template'),
    left: html`<button class="nav-btn" onClick=${cancel}>${tr('Cancel')}</button>`,
    right: html`<button class="nav-btn strong" id="template-save" onClick=${save}>${tr('Save')}</button>`,
  }}>
    <${WorkoutEditor} draft=${draft} mode="template" onChange=${onChange} header=${header} />
    <p class="footnote">${tr('Numbers you enter here are targets. When you start the template, your actual numbers from last time take priority.')}</p>
  <//>`;
}

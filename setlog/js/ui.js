// UI infrastructure: navigation, modals (promise based), toasts, shared widgets.
import { tr } from './i18n.js';
import {
  html, useState, useEffect, useRef, useReducer, useLayoutEffect,
} from './lib.js';
import { Icon } from './icons.js';
import {
  S, emit, subscribe, useStore, profiles, getWorkout, setActiveProfile, profileLabel, profileInitial, getProfile, flushActive,
} from './store.js';
import { uid } from './util.js';
import { isShareHash } from './core/share.js';

// ---------- navigation ----------
export const TABS = ['profile', 'history', 'workout', 'progress', 'exercises', 'measure'];
export const nav = {
  tab: 'workout',
  stacks: Object.fromEntries(TABS.map((t) => [t, []])),
  sheetOpen: false,
};
// Keep each visited tab once. Selecting Workout explicitly returns home.
const trail = ['workout'];
// Guard unsaved screens and full-screen forms on Back or a tab reset.
const leaveGuards = new Map(); // nav entry key -> () => true when there are unsaved changes
export function useLeaveGuard(key, isDirty) {
  useLayoutEffect(() => {
    if (!key) return undefined;
    leaveGuards.set(key, isDirty);
    return () => leaveGuards.delete(key);
  }, [key, isDirty]);
}
const confirmLeave = () => confirmDialog({ title: tr('Discard changes?'), ok: tr('Discard'), cancel: tr('Keep editing'), destructive: true });
export async function setTab(t) {
  if (nav.tab === t && nav.stacks[t].length) {
    const dirty = nav.stacks[t].some((e) => leaveGuards.get(e.key)?.());
    if (dirty && !await confirmLeave()) return;
    nav.stacks[t] = [];
  }
  if (t === 'workout') trail.length = 1;
  else if (t !== nav.tab) {
    const index = trail.indexOf(t);
    if (index >= 0) trail.splice(index, 1);
    trail.push(t);
  }
  nav.tab = t;
  emit('nav');
}
// Tabs stay mounted. Never leave a hidden workout open or discard unsaved edits.
export function closeProfileScreens(restoring = false) {
  const affected = [];
  for (const stack of Object.values(nav.stacks)) {
    const index = stack.findIndex(({ screen, props }) => {
      if (props.profileId === 'p2' || props.forProfile === 'p2' || props.pid === 'p2') return true;
      if (screen !== 'workout-detail' && screen !== 'workout-edit' && !props.fromWorkoutId) return false;
      return restoring || getWorkout(props.fromWorkoutId || props.id)?.profileId === 'p2';
    });
    if (index < 0) continue;
    if (stack.slice(index).some(e => leaveGuards.get(e.key)?.())) {
      toast('Save or cancel your open edits first.');
      return false;
    }
    affected.push({ stack, index });
  }
  for (const { stack, index } of affected) stack.splice(index);
  if (affected.length) emit('nav');
  return true;
}
export function push(screen, props = {}) {
  const returnWorkout = nav.sheetOpen ? S.active?.id : null;
  nav.sheetOpen = false;
  nav.stacks[nav.tab].push({ key: uid(), screen, props, returnWorkout });
  emit('nav');
}
export function pop() {
  const entry = nav.stacks[nav.tab].pop();
  if (entry?.returnWorkout && entry.returnWorkout === S.active?.id) nav.sheetOpen = true;
  emit('nav');
}
export function openSheet() {
  // Resuming manually supersedes any earlier trip from the sheet to exercise info.
  for (const stack of Object.values(nav.stacks)) for (const entry of stack) entry.returnWorkout = null;
  nav.sheetOpen = true;
  emit('nav');
}
export function closeSheet() { nav.sheetOpen = false; emit('nav'); }

// ---------- modals ----------
const modals = [];
function emitModals() { emit('modals'); }
export function openModal(kind, props = {}) {
  return new Promise((resolve) => {
    const m = { id: uid(), kind, props, resolve: null };
    m.resolve = (v) => {
      const i = modals.indexOf(m);
      if (i >= 0) modals.splice(i, 1);
      emitModals();
      resolve(v);
    };
    modals.push(m);
    emitModals();
  });
}
export const closeAllModals = () => { while (modals.length) modals[modals.length - 1].resolve(undefined); };

/** confirm({title, message, ok, cancel, destructive}) -> true/false */
export const confirmDialog = (props) => openModal('confirm', props).then((v) => v === true);
/** actionSheet({title, message, actions:[{label, value, destructive, icon, checked}]}) -> value|undefined */
export const actionSheet = (props) => openModal('actions', props);
/** promptDialog({title, message, value, placeholder, ok, inputMode}) -> string|null */
export const promptDialog = (props) => openModal('prompt', props).then((v) => (v === undefined ? null : v));
/** Full-screen custom modal: render(close, navKey) */
export const openScreenModal = (render) => openModal('screen', { render });
/** Centered custom dialog: render(close) */
export const openDialog = (render) => openModal('dialog', { render });

// Some controls expand inside a screen or picker. A covered control must
// never intercept Back from the dialog or detail screen above it.
const dismissals = new Map();
const topLayer = () => modals.at(-1) || (nav.sheetOpen ? S.active : nav.stacks[nav.tab].at(-1) || nav.tab);
export function useBackDismiss(open, dismiss) {
  const latest = useRef();
  latest.current = dismiss;
  useLayoutEffect(() => {
    if (!open) return;
    const owner = topLayer();
    dismissals.set(owner, latest);
    emit('back');
    return () => {
      if (dismissals.get(owner) === latest) dismissals.delete(owner);
      emit('back');
    };
  }, [open]);
}

function backDepth() {
  let depth = trail.length - 1 + modals.length + Number(nav.sheetOpen) + dismissals.size;
  for (const tab of trail) {
    for (const entry of nav.stacks[tab]) {
      depth++;
      if (entry.returnWorkout && entry.returnWorkout === S.active?.id) depth++;
    }
  }
  return depth;
}

async function stepBack() {
  const layer = topLayer();
  const dismiss = dismissals.get(layer);
  if (dismiss) return dismiss.current();
  const modal = modals.at(-1);
  const screen = nav.stacks[nav.tab].at(-1);
  const key = modal?.id ?? (nav.sheetOpen ? null : screen?.key);
  if (leaveGuards.get(key)?.()) {
    if (!await confirmLeave() || topLayer() !== layer) return;
  }
  if (modal) modal.resolve(undefined);
  else if (nav.sheetOpen) {
    flushActive();
    closeSheet();
  } else if (screen) pop();
  else if (trail.length > 1) {
    trail.pop();
    nav.tab = trail.at(-1);
    emit('nav');
  }
}

// Android Back traverses browser history. Store only depth, never screen
// props, workout data or modal callbacks. At home there is no exit blocker.
export function installBackNavigation(browser = window) {
  const history = browser.history;
  const readDepth = () => {
    const value = history.state?.setlogDepth;
    return Number.isSafeInteger(value) && value > 0 && value < history.length ? value : 0;
  };
  let depth = readDepth();
  let unwinding = false;
  let timer;
  function sync() {
    if (unwinding) return;
    const target = backDepth();
    try {
      if (target < depth) {
        // In-app close, tab reset, reload or Forward into a stale entry.
        // Wait for this traversal before acting on further UI changes.
        unwinding = true;
        history.go(target - depth);
      }
      while (depth < target) {
        history.pushState({ setlogDepth: depth + 1 }, '');
        depth++;
      }
    } catch {
      // A sandboxed preview may disallow history changes.
      unwinding = false;
    }
  }
  function schedule() {
    // Coalesce a menu closing and its chosen dialog opening in the same turn.
    clearTimeout(timer);
    timer = setTimeout(sync, 0);
  }
  function traverse() {
    // A shared link opened inside this document already added an entry.
    // Reuse it for the import prompt instead of leaving a blank step below it.
    if (isShareHash(browser.location.hash)) {
      history.replaceState({ setlogDepth: ++depth }, '');
      schedule();
      return;
    }
    const previous = depth;
    depth = readDepth();
    if (!unwinding && depth < previous) stepBack();
    unwinding = false;
    schedule();
  }
  const unsubscribe = subscribe(['nav', 'modals', 'back'], schedule);
  browser.addEventListener('popstate', traverse);
  sync();
  return () => {
    unsubscribe();
    clearTimeout(timer);
    browser.removeEventListener('popstate', traverse);
  };
}

function ConfirmDialog({ props, close }) {
  const {
    title, message, ok = tr('OK'), cancel = tr('Cancel'), destructive = false, extra = null,
  } = props;
  const [armed, arm] = useState(!destructive);
  const safe = useRef();
  useEffect(() => {
    if (!destructive) return;
    safe.current?.focus();
    const timer = setTimeout(() => arm(true), 450);
    return () => clearTimeout(timer);
  }, []);
  return html`<div class="dialog" role="alertdialog" aria-modal="true" aria-label=${title}>
    ${title && html`<h3>${title}</h3>`}
    ${message && html`<p>${message}</p>`}
    ${extra}
    <div class="btns two">
      ${cancel && html`<button ref=${safe} class="btn" onClick=${() => close(false)}>${cancel}</button>`}
      <button class=${'btn ' + (destructive ? 'btn-danger' : 'btn-primary')} disabled=${!armed} onClick=${() => armed && close(true)}>${ok}</button>
    </div>
  </div>`;
}

function PromptDialog({ props, close }) {
  const [v, setV] = useState(props.value ?? '');
  const ref = useRef();
  useEffect(() => { setTimeout(() => { ref.current?.focus(); ref.current?.select?.(); }, 60); }, []);
  const submit = (e) => { e?.preventDefault(); close(v); };
  return html`<form class="dialog" onSubmit=${submit}>
    ${props.title && html`<h3>${props.title}</h3>`}
    ${props.message && html`<p>${props.message}</p>`}
    ${props.multiline
      ? html`<textarea ref=${ref} class="textarea" id="prompt-input" value=${v} placeholder=${props.placeholder || ''}
          onInput=${(e) => setV(e.target.value)}></textarea>`
      : html`<input ref=${ref} class="input" id="prompt-input" value=${v} placeholder=${props.placeholder || ''}
          inputmode=${props.inputMode || 'text'} type=${props.type || 'text'} enterkeyhint="done" autocomplete="off"
          onInput=${(e) => setV(e.target.value)} />`}
    ${props.alternate && html`<button type="button" class="btn btn-tinted"
      onClick=${() => close(props.alternate.value)}>${props.alternate.label}</button>`}
    <div class="btns two">
      <button type="button" class="btn" onClick=${() => close(undefined)}>${tr('Cancel')}</button>
      <button type="submit" class="btn btn-primary">${props.ok || tr('Save')}</button>
    </div>
  </form>`;
}

function ActionSheet({ props, close }) {
  const { title, message, actions = [] } = props;
  return html`<div class="action-sheet" role="dialog" aria-modal="true">
    <div class="action-group">
      ${(title || message) && html`<div class="action-title">${title && html`<strong>${title}</strong>`}${message}</div>`}
      ${actions.filter(Boolean).map((a) => html`<button class=${'action' + (a.destructive ? ' destructive' : '') + (a.checked ? ' checked' : '')}
          onClick=${() => close(a.value)}>${a.icon && html`<${Icon} name=${a.icon} />`}${a.label}</button>`)}
    </div>
    <div class="action-group"><button class="action cancel" onClick=${() => close(undefined)}>${tr('Cancel')}</button></div>
  </div>`;
}

export function ModalHost() {
  useStore('modals');
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && modals.length) modals[modals.length - 1].resolve(undefined); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return html`${modals.map((m, i) => {
    const close = (v) => m.resolve(v);
    if (m.kind === 'screen') {
      return html`<div key=${m.id} class="fs" style=${`z-index:${50 + i * 2}`}>${m.props.render(close, m.id)}</div>`;
    }
    const middle = m.kind !== 'actions';
    let body;
    if (m.kind === 'confirm') body = html`<${ConfirmDialog} props=${m.props} close=${close} />`;
    else if (m.kind === 'prompt') body = html`<${PromptDialog} props=${m.props} close=${close} />`;
    else if (m.kind === 'actions') body = html`<${ActionSheet} props=${m.props} close=${close} />`;
    else body = m.props.render(close);
    return html`<div key=${m.id}>
      <div class="backdrop" style=${`z-index:${60 + i * 2}`} onClick=${() => close(undefined)}></div>
      <div class=${'modal-wrap' + (middle ? ' middle' : '')} style=${`z-index:${61 + i * 2}`}>${body}</div>
    </div>`;
  })}`;
}

// ---------- toasts ----------
const toasts = [];
export function toast(msg, { action = null, ms = 3200 } = {}) {
  const t = { id: uid(), msg, action };
  toasts.push(t);
  if (toasts.length > 3) toasts.shift();
  emit('toasts');
  setTimeout(() => {
    const i = toasts.indexOf(t);
    if (i >= 0) { toasts.splice(i, 1); emit('toasts'); }
  }, action ? Math.max(ms, 5000) : ms);
}
export function ToastHost() {
  useStore('toasts');
  return html`<div class="toasts" aria-live="polite">${toasts.map((t) => html`<div class="toast" key=${t.id}>
    <span>${t.msg}</span>
    ${t.action && html`<button onClick=${() => {
      t.action.fn();
      const i = toasts.indexOf(t);
      if (i >= 0) { toasts.splice(i, 1); emit('toasts'); }
    }}>${t.action.label}</button>`}
  </div>`)}</div>`;
}

// ---------- hooks ----------
export function useNow(ms = 1000, enabled = true) {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (!enabled) return undefined;
    const t = setInterval(force, ms);
    return () => clearInterval(t);
  }, [ms, enabled]);
  return Date.now();
}
export function useForce() {
  const [, force] = useReducer((x) => x + 1, 0);
  return force;
}

// ---------- shared widgets ----------
export function NavBar({
  title, back = null, left = null, right = null, solid = false, onBack,
}) {
  return html`<header class=${'nav' + (solid ? ' solid' : '')}>
    <div class="nav-inner">
      <div class="nav-side">
        ${back !== null && html`<button class="nav-btn" onClick=${onBack || pop} aria-label=${tr('Go back')}>
          <${Icon} name="chevronLeft" /><span>${back}</span></button>`}
        ${left}
      </div>
      <div class="nav-title">${title}</div>
      <div class="nav-side right">${right}</div>
    </div>
  </header>`;
}

/** A screen with its own scroll area; the nav bar gets a hairline once scrolled. */
export function Screen({
  nav: navProps = {}, large = null, variant = '', children, bottom = null, scrollKey, scrollHeading = false,
}) {
  const ref = useRef();
  const [scrolled, setScrolled] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || scrollHeading) return undefined;
    const on = () => { setScrolled(el.scrollTop > 4); };
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, [scrollHeading]);
  useEffect(() => { if (scrollKey !== undefined && ref.current) ref.current.scrollTop = 0; }, [scrollKey]);
  const heading = large ? html`<header class=${'nav page-heading' + (scrolled ? ' solid' : '')}>
      <div class="nav-inner">
        <h1 class="large-title">${large}</h1>
        ${navProps.left}${navProps.right}
      </div>
    </header>` : html`<${NavBar} ...${navProps} solid=${scrolled || navProps.solid} />`;
  return html`<div class=${variant ? 'screen ' + variant : 'screen'}>
    ${!scrollHeading && heading}
    <div class="scroll" ref=${ref}><div class="page">
      ${scrollHeading && heading}
      ${children}
    </div></div>
    ${bottom}
  </div>`;
}

export function Switch({ checked, onChange, id, label }) {
  return html`<label class="switch"><input type="checkbox" role="switch" id=${id} aria-label=${label}
    checked=${checked} onChange=${(e) => onChange(e.target.checked)} /><span></span></label>`;
}

export function Seg({ options, value, onChange, id }) {
  return html`<div class="seg" role="tablist" id=${id}>${options.map((o) => html`<button role="tab"
    aria-selected=${o.value === value} class=${o.value === value ? 'on' : ''} onClick=${() => onChange(o.value)}>${o.label}</button>`)}</div>`;
}

export function Empty({ icon = 'dumbbell', title, text, children }) {
  return html`<div class="empty"><${Icon} name=${icon} /><h3>${title}</h3>${text && html`<p>${text}</p>`}
    ${children && html`<div style="margin-top:16px">${children}</div>`}</div>`;
}

export function Cell({
  title, sub, value, icon, onClick, chevron = !!onClick, danger = false, children, id,
}) {
  const inner = html`
    ${icon && html`<div class="cell-icon"><${Icon} name=${icon} /></div>`}
    <div class="cell-main"><div class="cell-title">${title}</div>${sub && html`<div class="cell-sub">${sub}</div>`}</div>
    ${value !== undefined && value !== null && html`<div class="cell-value ellipsis">${value}</div>`}
    ${children}
    ${chevron && html`<span class="chev"><${Icon} name="chevronRight" /></span>`}`;
  const cls = 'cell' + (danger ? ' danger' : '');
  return onClick
    ? html`<button class=${cls} id=${id} onClick=${onClick}>${inner}</button>`
    : html`<div class=${cls} id=${id}>${inner}</div>`;
}

export function ProfileBadge({ id, small = false, showName = true }) {
  const p = getProfile(id);
  const name = profileLabel(id);
  return html`<span class=${'profile-badge' + (small ? ' sm' : '')} style=${`--user-color:${p.color}`}>
    <span class="ini" aria-hidden="true">${profileInitial(id)}</span>
    ${showName && html`<span class="ellipsis">${name}</span>`}
  </span>`;
}

export function ProfileSwitcher({ compact = false, value = null, onChange = null, style = '' }) {
  useStore('profiles', 'profile', 'activeProfile', 'settings');
  const list = profiles();
  if (list.length < 2) return null;
  const active = value || S.activeProfile;
  const pick = (id) => {
    if (onChange) onChange(id);
    else setActiveProfile(id);
  };
  return html`<div class=${'profile-switch' + (compact ? ' compact' : '')} role="tablist" aria-label=${tr('Switch profile')} style=${style}>
    ${list.map((p) => html`<button key=${p.id} role="tab" type="button"
      id=${'profile-switch-' + p.id}
      aria-selected=${active === p.id} class=${active === p.id ? 'on' : ''}
      onClick=${() => pick(p.id)}>
      <span class="profile-dot" style=${`--user-color:${p.color}`} aria-hidden="true"></span>
      <span class="ellipsis">${profileLabel(p.id)}</span>
    </button>`)}
  </div>`;
}

export { subscribe, S };

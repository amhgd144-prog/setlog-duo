import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as tick } from 'node:timers/promises';
import { S } from '../setlog/js/store.js';
import {
  nav, installBackNavigation, setTab, push, pop, openSheet, closeSheet,
  openScreenModal, actionSheet, confirmDialog, closeAllModals,
} from '../setlog/js/ui.js';

// Deliver history.go separately, like a browser. An app-initiated traversal
// must never behave like a second Back press.
function fixture(t, initial = 0) {
  const browser = new EventTarget();
  browser.location = { hash: '' };
  const entries = [null];
  let index = 0;
  let pending = null;
  browser.history = {
    get length() { return entries.length; },
    get state() { return entries[index]; },
    pushState(state) {
      assert.deepEqual(Object.keys(state), ['setlogDepth']);
      entries.splice(++index, Infinity, state);
    },
    go(delta) { pending = delta; },
  };
  for (let i = 1; i <= initial; i++) browser.history.pushState({ setlogDepth: i });
  const stop = installBackNavigation(browser);
  t.after(() => {
    stop();
    closeAllModals();
    closeSheet();
    S.active = null;
    for (const stack of Object.values(nav.stacks)) stack.length = 0;
    setTab('workout');
  });
  async function traverse(delta) {
    index += delta;
    assert.ok(index >= 0 && index < entries.length);
    browser.dispatchEvent(new Event('popstate'));
    await tick();
  }
  return {
    depth: () => index,
    back: () => traverse(-1),
    forward: () => traverse(1),
    async settle(expected) {
      await tick();
      assert.equal(pending, expected);
      pending = null;
      await traverse(expected);
    },
  };
}

test('Back follows details and recent tabs, preserving a covered stack and leaving home free', async t => {
  const browser = fixture(t);
  assert.equal(browser.depth(), 0);
  await setTab('progress');
  push('muscle');
  push('rankings');
  await setTab('history');
  push('workout-detail');
  await tick();
  assert.equal(browser.depth(), 5);
  await browser.back();
  assert.equal(nav.tab, 'history');
  assert.equal(nav.stacks.history.length, 0);
  await browser.back();
  assert.equal(nav.tab, 'progress');
  assert.equal(nav.stacks.progress.at(-1).screen, 'rankings');
  await browser.back();
  assert.equal(nav.stacks.progress.at(-1).screen, 'muscle');
  await browser.back();
  await browser.back();
  assert.equal(nav.tab, 'workout');
  assert.equal(browser.depth(), 0);
});

test('Back cancels only the top modal, then minimizes without touching either workout lane', async t => {
  const browser = fixture(t);
  const draft = { id: 'session', mode: 'duo', rests: { p1: 123, p2: 456 }, exercises: [{ byProfile: {
    p1: { sets: [{ r: '8', done: true }] }, p2: { sets: [{ r: '7' }] },
  } }] };
  S.active = structuredClone(draft);
  openSheet();
  const picker = openScreenModal(() => {});
  const confirm = confirmDialog({ destructive: true });
  await tick();
  assert.equal(browser.depth(), 3);
  await browser.back();
  assert.equal(await confirm, false);
  assert.equal(browser.depth(), 2);
  await browser.back();
  assert.equal(await picker, undefined);
  assert.ok(nav.sheetOpen);
  await browser.back();
  assert.equal(nav.sheetOpen, false);
  assert.deepEqual(S.active, draft);
  assert.equal(browser.depth(), 0);
});

test('exercise info returns to its workout once and never reopens a replacement draft', async t => {
  const browser = fixture(t);
  S.active = { id: 'a' };
  openSheet();
  push('exercise');
  await tick();
  assert.equal(browser.depth(), 2);
  await browser.back();
  assert.ok(nav.sheetOpen);
  push('exercise');
  S.active = { id: 'b' };
  pop();
  assert.equal(nav.sheetOpen, false);
  await browser.settle(-1);
});

test('in-app closes, chained menus, tab resets and Forward leave no phantom Back steps', async t => {
  const browser = fixture(t);
  await setTab('profile');
  push('settings');
  const menu = actionSheet({});
  await tick();
  closeAllModals();
  await menu;
  const next = confirmDialog({});
  await tick();
  assert.equal(browser.depth(), 3);
  await browser.back();
  assert.equal(await next, false);
  pop();
  await browser.settle(-1);
  assert.equal(nav.tab, 'profile');
  await browser.forward();
  await browser.settle(-1);
  assert.equal(nav.stacks.profile.length, 0);
  push('settings');
  await setTab('history');
  await setTab('profile');
  await tick();
  assert.equal(browser.depth(), 3);
  await setTab('workout');
  await browser.settle(-3);
  assert.equal(browser.depth(), 0);
});

test('reload drops stale entries and handles a new screen opened during cleanup', async t => {
  const browser = fixture(t, 3);
  await setTab('measure');
  await browser.settle(-3);
  assert.equal(nav.tab, 'measure');
  assert.equal(browser.depth(), 1);
  await browser.back();
  assert.equal(nav.tab, 'workout');
});

// Single templates use #template= and folders use #folder=. Built-in
// exercises go by id, custom ones by name, category and body part, so the
// receiver gets matching exercises (or new custom ones) without any server.
const MAX_BYTES = 1024 * 1024;
const MAX_TEMPLATES = 200;
const TYPE_CODE = { normal: 'n', warmup: 'w', drop: 'd', failure: 'f' };
const CODE_TYPE = Object.fromEntries(Object.entries(TYPE_CODE).map(([k, v]) => [v, k]));
export const isShareHash = hash => /^#(?:template|folder)=/.test(hash);

function b64urlEncode(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(code) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

/** A template as a compact code for a share link. `exercises` maps id -> exercise. */
export function encodeTemplate(t, exercises) {
  return b64urlEncode(new TextEncoder().encode(JSON.stringify(templateData(t, exercises))));
}

function templateData(t, exercises, folder = false) {
  const groups = new Map();
  const e = t.exercises.filter((x) => exercises.has(x.exerciseId)).map((x) => {
    const ex = exercises.get(x.exerciseId);
    const o = { n: ex.name, c: ex.category, b: ex.bodyPart };
    if (ex.builtin) o.i = ex.id;
    o.s = x.sets.map((st) => {
      const row = [TYPE_CODE[st.type || 'normal'] || 'n', st.w ?? null, st.r ?? null, st.d ?? null, st.t ?? null];
      if (folder && st.rpe != null) row.push(st.rpe);
      while (row.length > 1 && row[row.length - 1] === null) row.pop();
      return row;
    });
    if (x.restSec !== null && x.restSec !== undefined) o.r = x.restSec;
    if (x.notes) o.o = x.notes;
    if (x.focus) o.m = x.focus;
    if (x.supersetId) {
      if (!groups.has(x.supersetId)) groups.set(x.supersetId, groups.size + 1);
      o.g = groups.get(x.supersetId);
    }
    return o;
  });
  const data = { v: 1, n: t.name, e };
  if (t.notes) data.f = t.notes;
  return data;
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 100000 ? v : null);

/**
 * Read a shared template out of a link (or any text containing one), keeping
 * only sane values. `categories` / `bodyParts` are the valid ids. Returns null
 * if the text holds none.
 */
export function decodeTemplate(text, options) {
  const m = String(text || '').match(/template=([A-Za-z0-9_-]{8,})/);
  if (!m) return null;
  let d;
  try { d = JSON.parse(new TextDecoder().decode(b64urlDecode(m[1]))); } catch (e) { return null; }
  return readTemplate(d, options);
}

function readTemplate(d, { categories = [], bodyParts = [] } = {}, folder = false) {
  if (!d || d.v !== 1 || !Array.isArray(d.e)) return null;
  const cats = new Set(categories);
  const parts = new Set(bodyParts);
  const exercises = (folder ? d.e : d.e.slice(0, 40)).map((o) => {
    if (!o || typeof o !== 'object') return null;
    const name = str(o.n, folder ? MAX_BYTES : 80);
    if (!name) return null;
    const rows = Array.isArray(o.s) ? o.s : [];
    const sets = (folder ? rows : rows.slice(0, 30)).map((row) => {
      if (!Array.isArray(row)) return null;
      const type = typeof row[0] === 'string' && Object.hasOwn(CODE_TYPE, row[0]) ? CODE_TYPE[row[0]] : null;
      if (folder && (!type || row.length > 6 || row.slice(1).some(v => v != null && num(v) === null))) return null;
      const set = { type: type || 'normal' };
      ['w', 'r', 'd', 't'].forEach((k, i) => { const v = num(row[i + 1]); if (v !== null) set[k] = v; });
      if (folder && row[5] != null) {
        if (row[5] <= 0 || row[5] > 10) return null;
        set.rpe = row[5];
      }
      return set;
    }).filter(Boolean);
    if (folder && (!Array.isArray(o.s) || sets.length !== rows.length || !cats.has(o.c)
        || (o.r != null && num(o.r) === null))) return null;
    return {
      id: typeof o.i === 'string' && /^x-[a-z0-9-]+$/.test(o.i) ? o.i : null,
      name,
      category: cats.has(o.c) ? o.c : 'barbell',
      bodyPart: parts.has(o.b) ? o.b : 'other',
      sets: folder || sets.length ? sets : [{ type: 'normal' }],
      restSec: num(o.r),
      notes: str(o.o, folder ? MAX_BYTES : 500),
      group: Number.isInteger(o.g) ? o.g : null,
      focus: ['volume', 'volumeChange', 'reps', 'weightPerRep', 'repsChange'].includes(o.m) ? o.m : null,
    };
  }).filter(Boolean);
  const name = str(d.n, folder ? MAX_BYTES : 80);
  if (!name || !exercises.length || (folder && exercises.length !== d.e.length)) return null;
  return { name, notes: str(d.f, folder ? MAX_BYTES : 1000), exercises };
}

// Compare after resolving exercises to local IDs. Imported supersets have new
// IDs, so compare their grouping within each plan instead of the IDs themselves.
function planKey(t) {
  const groups = new Map();
  return JSON.stringify([str(t.name, MAX_BYTES), str(t.notes, MAX_BYTES), t.exercises.map(e => {
    if (e.supersetId && !groups.has(e.supersetId)) groups.set(e.supersetId, groups.size);
    return [e.exerciseId, str(e.notes, MAX_BYTES), e.restSec, e.focus || '', groups.get(e.supersetId),
      e.sets.map(s => [s.type || 'normal', s.w, s.r, s.d, s.t, s.rpe])];
  })]);
}

// A previous import may have been numbered. Ignore card sort order, but keep
// repeated plans, exercise order, set order and all targets significant.
export function existingSharedFolder(sourceName, incoming, saved) {
  const folders = new Map();
  for (const t of saved) {
    const f = t.folder;
    if (!f || t.archived || t.example || !f.startsWith(sourceName)) continue;
    if (f !== sourceName && !/^ \(([2-9]|[1-9]\d+)\)$/.test(f.slice(sourceName.length))) continue;
    if (!folders.has(f)) folders.set(f, []);
    folders.get(f).push(t);
  }
  if (!folders.size) return null;
  const keys = incoming.map(planKey).sort();
  for (const [name, plans] of folders) {
    if (plans.length === keys.length && plans.map(planKey).sort().every((key, i) => key === keys[i])) return name;
  }
  return null;
}

// Bound the expanded payload as well as the link. Reject the whole folder if
// any member is unreadable, so an incomplete plan never looks successful.
export async function encodeFolder(name, templates, exercises) {
  const members = templates.filter(t => t.folder === name && !t.archived && !t.example);
  if (!name || !members.length || members.length > MAX_TEMPLATES) return null;
  const items = members.map(t => templateData(t, exercises, true));
  if (items.some((t, i) => !t.e.length || t.e.length !== members[i].exercises.length)) return null;
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, n: name, items }));
  if (bytes.length > MAX_BYTES) return null;
  if (typeof CompressionStream === 'undefined') return 'j' + b64urlEncode(bytes);
  const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return 'z' + b64urlEncode(new Uint8Array(await new Response(compressed).arrayBuffer()));
}

export async function decodeFolder(text, options) {
  const match = String(text).match(/#folder=([zj])([A-Za-z0-9_-]+)/);
  if (!match || match[2].length > MAX_BYTES * 2) return null;
  try {
    const bytes = b64urlDecode(match[2]);
    let stream = new Blob([bytes]).stream();
    if (match[1] === 'z') stream = stream.pipeThrough(new DecompressionStream('deflate'));
    const reader = stream.getReader();
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let size = 0, json = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) { await reader.cancel(); return null; }
      json += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(json + decoder.decode());
    const name = str(data?.n, MAX_BYTES);
    if (!name || data.v !== 1 || !Array.isArray(data.items) ||
        !data.items.length || data.items.length > MAX_TEMPLATES) return null;
    const templates = data.items.map(t => readTemplate(t, options, true));
    return templates.every(Boolean) ? { name, templates } : null;
  } catch { return null; }
}


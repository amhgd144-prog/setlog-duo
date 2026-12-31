import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const script = fileURLToPath(new URL('../scripts/context.mjs', import.meta.url));

test('full UI handoff prints only the workout UI guide', () => {
  const output = execFileSync(process.execPath, [script, 'ui', '--full'], { encoding: 'utf8' });
  assert.equal(output.trim(), '===== docs/WORKOUT_UI.md =====\n' + read('docs/WORKOUT_UI.md').trim());
});

test('default lookups list only relevant modules and suites without embedding source', () => {
  for (const [topic, source, suite] of [
    ['ui', 'app.js', 'navigation'], ['workout', 'core/sessions.js', 'copy-rest'],
    ['muscles', 'core/rankings.js', 'rankings'], ['backup', 'core/backup.js', 'recovery'],
    ['History', 'screens/history.js', 'history-preview'],
  ]) {
    const out = execFileSync(process.execPath, [script, topic], { encoding: 'utf8' });
    assert.ok(out.includes(source) && out.includes(suite), topic);
    assert.ok(out.length < 2000 && !out.includes('====='), topic);
    assert.match(out, /^Setlog \d+\.\d+\.\d+/);
  }
});

test('workout UI guide points to existing function definitions', () => {
  const rows = read('docs/WORKOUT_UI.md').split('\n').filter(line => line.startsWith('| `'));
  assert.ok(rows.length, 'Expected a guide table with files and functions');
  for (const row of rows) {
    const [, file, symbols] = row.split('|');
    const path = file.trim().slice(1, -1);
    const source = read('setlog/js/' + path);
    for (const [, name] of symbols.matchAll(/`(\w+)`/g)) {
      assert.ok(source.includes('function ' + name + '('), path + ' is missing ' + name);
    }
  }
});

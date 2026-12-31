import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const guide = 'docs/AGENT_GUIDE.md';
const read = path => readFileSync(new URL(path, root), 'utf8');

test('agent guide points to existing modules and regression suites', () => {
  assert.ok(read('AGENTS.md').includes(guide));
  const rows = read(guide).split('\n').filter(line => line.startsWith('| ')).slice(2);
  assert.ok(rows.length > 0);
  for (const row of rows) {
    const [, area, , sources, checks] = row.split('|');
    const files = Array.from(sources.matchAll(/`([^`]+\.(?:js|css))`/g), m => 'setlog/js/' + m[1]);
    const suites = Array.from(checks.matchAll(/`([\w-]+)`/g), m => 'tests/' + m[1] + '.test.mjs');
    assert.ok(files.length && suites.length, area);
    for (const file of [...files, ...suites]) assert.ok(existsSync(new URL(file, root)), file);
  }
});

test('each source handoff contains the guide, decisions and current history once', () => {
  const script = fileURLToPath(new URL('scripts/context.mjs', root));
  for (const scope of ['workout', 'muscles', 'backup']) {
    const output = execFileSync(process.execPath, [script, scope, '--full'], { encoding: 'utf8' });
    const paths = Array.from(output.matchAll(/^===== (.+) =====$/gm), m => m[1]);
    assert.equal(new Set(paths).size, paths.length, scope);
    for (const name of ['AGENTS.md', guide, 'CHANGELOG.md', 'docs/ROADMAP.md']) {
      assert.ok(paths.includes(name) && output.includes(read(name)), scope + ' missing ' + name);
    }
    if (scope !== 'muscles') assert.ok(paths.includes('setlog/js/core/recovery.js'));
    if (scope === 'workout') {
      assert.ok(paths.includes('setlog/js/core/sessions.js'));
      assert.ok(paths.includes('setlog/js/core/exercise-time.js'));
    }
  }
});

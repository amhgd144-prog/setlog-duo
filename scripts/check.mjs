// Same Node test suite as CI. Keep successful output small and diagnose failures by name.
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const files = readdirSync(new URL('../tests/', import.meta.url))
  .filter(name => name.endsWith('.test.mjs')).sort().map(name => 'tests/' + name);
if (!files.length) throw Error('No test files found');
const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], {
  cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
});
if (run.error) throw run.error;
const lines = run.stdout.split(/\r?\n/);
const summary = lines.filter(line => /^# (tests|pass|fail|cancelled|skipped|todo|duration_ms) /.test(line));
const failures = lines.filter(line => /^\s*(not ok |location: )/.test(line));
if (run.stderr) process.stderr.write(run.stderr);
if (run.status !== 0 || !summary.some(s => /^# tests [1-9]/.test(s))) {
  console.error(failures.length ? failures.join('\n') : run.stdout.slice(-1500));
  console.error('Use node --test tests/<file>.test.mjs for details.');
  process.exitCode = run.status || 1;
}
console.log(summary.map(line => line.slice(2)).join(' | '));

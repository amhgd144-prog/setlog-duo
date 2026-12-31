// Default to read-only parity checks. Copy only explicitly requested source paths.
import { execFileSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const entries = ['index.html', 'manifest.webmanifest', 'sw.js', 'js', 'css', 'icons'];
function inventory(prefix) {
  const files = new Set();
  function visit(path) {
    const file = prefix + path;
    const stat = lstatSync(file, { throwIfNoEntry: false });
    if (!stat) return;
    if (stat.isDirectory()) {
      for (const name of readdirSync(file)) visit(path + '/' + name);
    } else if (stat.isFile()) files.add(path);
    else throw Error('Unexpected path: ' + file);
  }
  entries.forEach(visit);
  return files;
}
const source = inventory('setlog/');
const mirror = inventory('');
const equal = path => mirror.has(path) && source.has(path) &&
  readFileSync('setlog/' + path).equals(readFileSync(path));
const requested = process.argv.slice(2).map(path => path.replaceAll('\\', '/').replace(/^setlog\//, ''));
for (const path of requested) {
  if (!source.has(path)) throw Error('Expected a runtime source under setlog/: ' + path);
  if (equal(path)) continue;
  const changes = execFileSync('git', ['status', '--porcelain', '--ignored', '--untracked-files=all', '--', path], { encoding: 'utf8' });
  if (changes) throw Error('Review local mirror change first: ' + path);
}
for (const path of requested) {
  if (equal(path)) continue;
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync('setlog/' + path, path);
  mirror.add(path);
}
const different = [...new Set([...source, ...mirror])].filter(path => !equal(path));
if (different.length) {
  console.error('Review mirror differences:\n' + different.join('\n'));
  process.exitCode = 1;
} else console.log(source.size + ' runtime files match.');

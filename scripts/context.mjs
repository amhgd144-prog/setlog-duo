// Reuse the guide's feature table. Full source exports are opt-in.
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const topics = {
  ui: /^(App shell|Workout start|Entry|Navigation and rest|Exercises)$/,
  workout: /^(Workout start|Template sharing|Solo and Duo|Entry|Previous performance|Navigation and rest|Recovery and finish|Exercise time)$/,
  muscles: /^(Progress \/ Muscles|Exercise rankings|Both muscle maps)$/,
  backup: /^(Backup and import|Recovery and finish)$/,
};
const [scope, mode] = process.argv.slice(2);
if (mode && mode !== '--full') throw Error('Use --full only for a source export');
if (!mode) {
  const version = read('setlog/js/store.js').match(/const APP_VERSION = '([^']+)'/)?.[1];
  if (!version || !read('setlog/sw.js').includes("const VERSION = 'setlog-v" + version + "'")) {
    throw Error('Check APP_VERSION and service worker VERSION');
  }
  console.log('Setlog ' + version + ' | paths under setlog/js/ | checks under tests/*.test.mjs');
  const rows = read('docs/AGENT_GUIDE.md').split(/\r?\n/).filter(line => line.startsWith('| ')).slice(2);
  const names = [];
  let matches = 0;
  for (const row of rows) {
    const [, label, , sources, checks] = row.split('|').map(s => s.trim());
    const area = label.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    names.push(area);
    if (!scope) continue;
    const relevant = Object.hasOwn(topics, scope)
      ? topics[scope].test(area)
      : area.toLowerCase().includes(scope.toLowerCase());
    if (!relevant) continue;
    matches++;
    const paths = [...sources.matchAll(/`([^`]+\.(?:js|css))`/g)].map(m => m[1]);
    const suites = [...checks.matchAll(/`([\w-]+)`/g)].map(m => m[1]);
    console.log([area, paths.join(' '), suites.join(' ')].join(' | '));
  }
  if (!matches) console.log('Topics | ' + names.join(' | '));
} else {
  exportSource(scope);
}

function exportSource(scope) {
  const scopes = {
    ui: [],
    muscles: ['core/muscles', 'core/targets', 'core/seed', 'core/rankings', 'core/ratings', 'screens/rankings', 'anatomy', 'anatomy-paths', 'map-controls', 'screens/muscles', 'pickers', 'core/catalog'],
    workout: ['workout-controls', 'editor', 'sheet', 'core/recap', 'core/muscles', 'pickers', 'core/catalog', 'core/drafts', 'core/duo', 'core/sessions', 'core/recovery', 'core/exercise-time'],
    backup: ['backup-reminder', 'io', 'core/backup', 'core/duo', 'core/csv', 'core/recovery', 'db'],
  };
  if (!Object.hasOwn(scopes, scope)) throw Error('Choose ' + Object.keys(scopes).join(', '));
  const files = scope === 'ui' ? ['docs/WORKOUT_UI.md'] : [
    'AGENTS.md',
    'docs/AGENT_GUIDE.md',
    'CHANGELOG.md',
    'README.md',
    'docs/FEATURES.md',
    'docs/ARCHITECTURE.md',
    'docs/DATA_MODEL.md',
    'docs/CALCULATIONS.md',
    'docs/TESTING.md',
    'docs/ROADMAP.md',
    ...scopes[scope].map((x) => 'setlog/js/' + x + '.js'),
  ];
  for (const path of files) {
    console.log('===== ' + path + ' =====');
    console.log(read(path));
  }
}

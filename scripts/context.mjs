// Export a focused text handoff without binaries, vendor code or user data.
import { readFileSync } from 'node:fs';
const scopes = {
  ui: [],
  muscles: ['core/muscles', 'core/targets', 'core/seed', 'core/rankings', 'core/ratings', 'screens/rankings', 'anatomy', 'anatomy-paths', 'map-controls', 'screens/muscles', 'pickers', 'core/catalog'],
  workout: ['workout-controls', 'editor', 'sheet', 'core/recap', 'core/muscles', 'pickers', 'core/catalog', 'core/drafts', 'core/duo', 'core/sessions', 'core/recovery', 'core/exercise-time'],
  backup: ['backup-reminder', 'io', 'core/backup', 'core/duo', 'core/csv', 'core/recovery', 'db'],
};
const scope = process.argv[2];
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
  console.log(readFileSync(new URL('../' + path, import.meta.url), 'utf8'));
}

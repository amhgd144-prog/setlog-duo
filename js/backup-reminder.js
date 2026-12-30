import { html } from './lib.js';
import { Icon } from './icons.js';
import { S, useStore, setMeta, isPreview, workoutsFor } from './store.js';
import { backupDue } from './core/backup.js';
import { backupJSON, saveFile, dateStamp } from './io.js';
import { relDayLower } from './util.js';
import { tr } from './i18n.js';
import { toast } from './ui.js';

export async function doBackup() {
  let r;
  try { r = await saveFile(`setlog-backup-${dateStamp()}.json`, backupJSON(), 'application/json'); } catch (e) { toast(e.message); return; }
  if (r !== 'cancelled') { setMeta({ lastBackupAt: Date.now() }); toast(r === 'shared' ? tr('Backup ready') : tr('Backup downloaded')); }
}

export function BackupReminder() {
  useStore('meta', 'workouts', 'settings');
  if (isPreview() || !backupDue(S.settings.duoEnabled ? S.workouts.length : workoutsFor('p1').length, S.meta)) return null;
  return html`<div class="banner info backup-reminder"><${Icon} name="shield" /><div>
    <strong>${S.meta.lastBackupAt ? 'Last backup ' + relDayLower(S.meta.lastBackupAt) : 'Back up your training log'}</strong>
    <div>Save a full JSON copy somewhere off this phone. ${S.settings.duoEnabled ? 'Includes both profiles.' : 'Includes hidden history.'}</div>
    <div class="actions"><button class="link-btn" onClick=${doBackup}>Back up now</button>
      <button class="link-btn" onClick=${() => setMeta({ backupSnoozedAt: Date.now() })}>Remind in 7 days</button></div>
  </div></div>`;
}

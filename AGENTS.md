# Setlog Duo

Use `C:\workspace\setlog-ui` on this PC. `C:\Setlog` is backup only. Keep work local.

## Start small

- Run `git status -sb`, `git log -1 --oneline` and `node scripts/context.mjs <topic>` together. The last command checks both runtime versions and lists related files and tests. Use ui, workout, muscles, backup, a feature name or omit the topic for a menu.
- Inspect only relevant code and tests. Search [the guide](docs/AGENT_GUIDE.md) or docs/FEATURES.md for details as needed. Read recent CHANGELOG.md entries only for history. Check docs/ROADMAP.md before proposing missing features and docs/DATA_MODEL.md before storage changes. Avoid full exports and unrelated docs.
- Commit on the current development branch (`setlog-dev` here). Preserve other edits. If still on the old ui/refresh checkout, see [checkout notes](docs/AGENT_GUIDE.md#checkout). No routine branch per release.

## Change and verify

- Implement only the request. Keep Setlog static, offline, private, mobile-first and dependency-free. Preserve themes, English copy, vendor files, drafts, old JSON and CSV precision. Keep calculations in js/core and pass profile IDs explicitly. Duo lanes can differ.
- Edit runtime in `setlog/`. For app releases bump APP_VERSION and sw.js VERSION together and cache new assets. Run `node scripts/mirror.mjs setlog/js/store.js setlog/sw.js` with all changed source paths to update and verify Pages copies. Review deletions separately. Skip version bumps for tooling and docs.
- Add focused regression coverage for behavior changes. Run `node scripts/check.mjs` once for the complete suite. Inspect failure details only as needed. Use [risk-based browser checks](docs/TESTING.md#scope) for affected interactions.
- Keep scratch work in a unique Setlog folder under the OS temp directory, including browser profiles, screenshots, logs, test copies and temporary indexes. In a finally block, stop only your own helpers, remove only that verified folder and check it is gone, even on failure. Preserve requested deliverables and report any leftovers. Never sweep shared folders or Git metadata.
- Add a concise dated entry to CHANGELOG.md with version if applicable, behavior, affected files and verification gaps. Update only outdated references, formulas or guide rows. Reserve docs/CHANGELOG.md for user-facing releases.
- Review the scoped diff and commit only requested files locally. Exclude personal exports. Report checks, gaps and assumptions.

## Manual publishing

Never push, probe remotes or retry authentication. Give the user a copy-ready PowerShell command using `&`, the full path from `(Get-Command git.exe).Source`, `-C "C:\workspace\setlog-ui"` and `push origin <full-commit-hash>:refs/heads/main`. Flag earlier included commits. Never force. Report as local until confirmed.

# Working on Setlog Duo

**Windows checkout on this PC.** Use `C:\workspace\setlog-ui` for Setlog development, tests, commits and manual publishing commands. `C:\Setlog` is a backup only. If starting there, switch to the active checkout and read its AGENTS.md and CHANGELOG.md before planning. Verify the version from the active files on each task.

Read CHANGELOG.md before planning work. Update it with every change, including fixes, tests, tooling and documentation. Record the date, version if applicable, behavior, affected files and verification gaps. Keep local work and prototypes separate from committed app changes. Keep docs/CHANGELOG.md as the short release summary.

For each completed update, run the checks below, review the diff and commit only the requested changes locally. Never include personal exports.

**The user ships manually.** Do not push from Codex, even as a dry run. Skip remote checks and authentication retries. In the final reply, give the user a copy-ready PowerShell command for the reviewed commit. Use the full path returned by `(Get-Command git.exe).Source` with PowerShell’s `&` operator because Git may be missing from the user’s PATH. Use `-C` with the actual worktree path, then `push origin <full-commit-hash>:refs/heads/main` for Setlog Pages. Fill in all values, flag any earlier commits included and never use force. Report the commit as local until the user confirms publication.

Read README.md, [the agent guide](docs/AGENT_GUIDE.md) and docs/FEATURES.md. Check the current branch, local edits and runtime version against the guide before planning. Use its feature table to find the screen, core logic and tests. Check docs/ROADMAP.md before calling something missing. When behavior or ownership changes, update the relevant guide row and retire stale roadmap items.

Identify the requested behavior, affected modules and tests before editing. Only implement the current request. Roadmap ideas need an explicit request. Preserve all unrelated features. Treat docs/upstream/, any older docs/dev/ files and DUO-1.8.md as historical material.

Work from setlog/ for runtime changes. The tracked root index.html, sw.js, manifest.webmanifest, js/, css/ and icons/ mirror the app for GitHub Pages. Synchronize changed runtime files in both locations and check parity before publishing. Keep prototypes outside both runtime trees. See docs/ROADMAP.md for the agreed artwork scope and approval point.

- Keep the app static, offline, private and mobile-first. Bundle assets locally. Keep vendor code intact and avoid new dependencies. Match existing themes, spacing, one-handed controls and English copy.
- Keep calculations in js/core, outside UI and persistence. Reuse existing helpers. Pass the profile ID explicitly. Never assume two profiles have the same exercises or number of sets.
- Preserve old JSON, CSV precision and active drafts. Review docs/DATA_MODEL.md before changing storage. Test old data and separate profiles.
- For behavior changes, update the feature reference, examples or formulas, regression tests and changelog together. For releases synchronize APP_VERSION and sw.js VERSION and cache every runtime file.
- Run npm test and the relevant browser checks in docs/TESTING.md. Report changes, untested paths and any assumptions. Never include user backups in distributions.

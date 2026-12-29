# 11 — Baseline Record

**Created:** 2026-11-14
**Purpose:** give the redesign a fixed, diffable starting point so "existing functionality preserved" can be proven rather than asserted.

---

## 1. Commits

| Commit | Message | Contents |
|---|---|---|
| `a7ebe5f` | Establish the audited baseline before the FixMate redesign | 770 tracked files: full source, assets, reference imagery, docs, Phase 1 audit |
| `6e5e2fd` | Keep generated Puppeteer profile data out of version control | removes `docs/puppeteer_profile/` from tracking; 554 tracked files |

The purge commit exists because the capture scripts write a Chrome profile into `docs/`; it was swept into the first commit and removed from tracking immediately. The blobs remain in history, but the working tree and all future diffs are clean. No source file changed in either commit — they are snapshots, not edits.

## 2. What is tracked

- `frontend/src`, `frontend/public` (device imagery), `frontend` config
- `backend` source, migrations, seed data (excluding `db.sqlite3`)
- `packages/model` profiles, kinematics, tests
- root scripts, batch launchers, `server.js`
- documentation, including `docs/audit/`

## 3. What is excluded and why

| Pattern | Reason |
|---|---|
| `.env`, `.env.*` | secrets (`.env.example` retained) |
| `*.sqlite3` | live data; snapshotted separately |
| `node_modules/`, `dist/` | reproducible / build output |
| `bin/` | 55 MB downloaded `cloudflared.exe` |
| `chrome-temp/`, `docs/puppeteer_profile/` | generated browser caches |
| `__pycache__/`, `*.pyc`, `*.log` | generated |

## 4. Database snapshot

The live database is `backend/db.sqlite3` (888 KB, 4 migrations).

```
../fixmate-baseline-db-2026-11-14.sqlite3
```

It sits beside the project (inside the workspace, outside the tree) so a schema/data regression can be compared even though the DB is untracked. It contains 42 devices, 214 components, 158 images, 30 guides as recorded in `02-data-inventory.md`.

## 5. Baseline verification

```bash
cd fixmate
git log --oneline -2          # 6e5e2fd, a7ebe5f
git status --porcelain        # only intentional later changes
git ls-files | wc -l          # 554
```

Restore the whole tree:

```bash
git checkout a7ebe5f -- .
```

Or export a clean archive:

```bash
git archive --format=tar a7ebe5f -o ../fixmate-baseline-2026-11-14.tar
```

## 6. Recreating the working state

```bash
npm install                     # root (concurrently)
npm --prefix frontend install   # frontend deps
python backend/manage.py migrate
cp ../fixmate-baseline-db-2026-11-14.sqlite3 backend/db.sqlite3   # optional: restore data
```

## 7. Post-baseline verification suite

| Check | Command | Expected at baseline |
|---|---|---|
| Model kinematics | `npm test` | 10 pass |
| Django API (hermetic) | `python backend/manage.py test api` | 22 pass |
| Production build | `npm run build` | exit 0 |
| Migrations | `python backend/manage.py showmigrations api` | 4 applied |

A redesign change is only acceptable if all four still pass and the counts in `02-data-inventory.md` are unchanged.

# 00 — Stack & Build Baseline

**Audit date:** 2026-11-14
**Workspace:** `C:\Users\chand\Downloads\fm` (project root `fixmate/`)
**Method:** commands executed locally; raw output in `docs/audit/_logs/`.

---

## 1. Runtime versions (measured)

| Component | Measured | Declared in `README.md` | Note |
|---|---|---|---|
| Node.js | **v24.19.0** | "v20+ (Node v26.13.0 verified)" | Docs drift; v24 runs the test suite. |
| Python | **3.13.15** | "v3.11+ (Python 3.12 verified)" | Docs drift; 3.13 runs Django 4 migrations and shell. |

No `engines` field is declared in either `package.json`, so nothing enforces the documented versions.

## 2. Repository state — baseline established

At first inspection there was **no `.git` directory** (`git rev-parse` → `fatal: not a git repository`). A baseline was created on 2026-11-14:

| Item | Value |
|---|---|
| Baseline commit | **`a7ebe5f`** — "Establish the audited baseline before the FixMate redesign." |
| Follow-up commit | `6e5e2fd` — untracks a generated Puppeteer profile cache |
| Tracked files | 554 |
| `.git` size | ~85 MB (source, assets and reference imagery) |
| Live DB | **not tracked** (`.gitignore` excludes `*.sqlite3`); copied to `../fixmate-baseline-db-2026-11-14.sqlite3` (888 KB) |

Excluded by `.gitignore`: `.env*`, `*.log`, `__pycache__/`, `node_modules/`, `dist/`, `*.sqlite3`, `bin/`, `chrome-temp/`, `docs/puppeteer_profile/`.

Note: the initial baseline commit swept in `docs/puppeteer_profile/` (a generated Chrome profile); it was removed from tracking in `6e5e2fd`. The blobs remain in history but the working tree and future diffs are clean.

Restore the baseline tree with `git checkout a7ebe5f -- .` (or `git archive a7ebe5f`), and restore data from the external DB copy.

## 3. Runtime map

| Process | Port | Entry point |
|---|---|---|
| Node static host + `/api` proxy | 3000 | `server.js` (`npm start`) |
| Django REST API | 8000 | `backend/manage.py runserver` |
| Vite dev server | 5173 | `npm --prefix frontend run dev` |

`run.bat` → `fixmate/run.bat`; `stop.bat` clears the published ports. The audit did **not** start or stop any service, so P-04 remains unverified.

## 4. Database

`backend/fixmate_core/settings.py`:

```python
BASE_DIR = Path(__file__).resolve().parent.parent   # -> fixmate/backend
DATABASES = {'default': {'ENGINE': 'django.db.backends.sqlite3',
                         'NAME': BASE_DIR / 'db.sqlite3'}}
```

- **Live database: `backend/db.sqlite3`.**
- `fixmate/db.sqlite3` (project root) is **not referenced** by settings. Its role is unknown; it must not be deleted or migrated by the redesign without the owner's decision.
- Applied migrations: `0001_initial`, `0002_…`, `0003_…`, `0004_…` (all `[X]`).
- Settings defaults worth noting for later phases: `DEBUG=True`, `ALLOWED_HOSTS=['*']`, `CORS_ALLOW_ALL_ORIGINS=True`. Not in redesign scope, but they are the current baseline.
- Authentication backends: `fixmate_core.auth_backend.DevAuthBackend` (file exists) + Django `ModelBackend`.

## 5. Tests

### 5.1 Model/kinematics suite — PASS

```
npm test   ->  exit 0
tests 10 | pass 10 | fail 0 | duration_ms 23.6
```

Checks 1–10 pass, including `10. Universal Catalogue Coverage: All 15 Devices Have Authentic 3D Profiles & Kinematic Zero-Drift`.

Discrepancy: `README.md` and `TESTING.md` describe **9** hand checks; the suite now runs **10**. Documentation must be corrected in a later phase, not by changing the test.

### 5.2 Django API suite — PASS (hermetic)

Originally the suite performed live Gemini calls: it hit `503 UNAVAILABLE` and was still running after ~9 minutes. It has since been made hermetic.

```
python backend/manage.py test api
Ran 22 tests in 1.393s
OK
django_test_exit=0
```

How:

- `api/testing_utils.isolate_gemini()` patches `gemini_service.get_gemini_api_key` to return empty for the lifetime of each test case, forcing the deterministic engine even on a machine with a real key.
- `test_gemini_diagnosis.test_11_gemini_request_path_is_mocked` patches `google.genai.Client` and asserts the SDK path parses a response, filters invented component/guide IDs and calls the provider exactly once.

No assertion was weakened and no test was skipped.

### 5.3 Production build — PASS

```
cd frontend && npm run build   ->  exit 0, 14.90s
dist/assets/index-*.js   2,097.25 kB │ gzip: 530.38 kB
dist/assets/index-*.css     64.17 kB │ gzip:  10.46 kB
vite: (!) chunk larger than 500 kB
```

`tsc && vite build` passed, so the current TypeScript tree type-checks. The single 2.1 MB JS chunk is the **performance baseline** for P-34; the redesign must not increase landing-route payload meaningfully, and should split the landing route out rather than add to this chunk.

## 6. Commands run (all read-only except build output)

```bash
cd fixmate
node --version; python --version
git rev-parse --is-inside-work-tree
npm test
python backend/manage.py test api            # 22 tests, 1.39 s
npm run build
python backend/manage.py showmigrations api
python backend/manage.py shell -c "exec(open('docs/audit/_logs/_dump_catalogue.py').read())"
python backend/manage.py shell -c "exec(open('docs/audit/_logs/_dump_content.py').read())"
node --experimental-strip-types --input-type=module -e "<profile dump>"
```

Raw logs: `_logs/npm-test.log`, `_logs/django-test.log`, `_logs/build.log`, `_logs/catalogue.json`, `_logs/content.json`, `_logs/profiles.json`.

## 7. Baseline summary for later comparison

| Metric | Baseline |
|---|---|
| Model tests | 10 passed |
| Django API tests | 22 passed (hermetic, 1.39 s) |
| TypeScript build | pass |
| JS payload (single chunk) | 2,097.25 kB / 530.38 kB gzip |
| CSS payload | 64.17 kB / 10.46 kB gzip |
| Migrations applied | 4 |
| Version control | git, baseline `a7ebe5f` (554 tracked files) |

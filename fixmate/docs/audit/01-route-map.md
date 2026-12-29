# 01 — Route, View & Navigation Map

**Method:** static reading of `frontend/src/utils/routing.ts`, `frontend/src/App.tsx` and `frontend/src/components/DashboardHeader.tsx`.
**Limitation:** no dev server or browser was run during this audit, so "renders" below means *the parser and view switch contain a path for it*, not that it was visually exercised.

---

## 1. Views

`ActiveAppView` (`DashboardHeader.tsx`) has nine members:

```
landing | dashboard | 3d-studio | device-catalog | repair-hub
parts-tools | diagnostics | ai-assistant | diagnosis
```

`ai-assistant` and `diagnosis` are **two separate views** already. The brief's "separate AI chat assistant" therefore has a route and a component (`AIAssistantView.tsx`) to build on; it must not be merged into `diagnosis`/`AIDiagnosisModal`.

## 2. Route table

| URL | Parser result | Notes |
|---|---|---|
| `/` | `landing`, deviceId `samsung-galaxy-m31s` | Landing is the default; **deviceId is hardcoded here too**. |
| `/devices` | `device-catalog` | |
| `/catalog` | `device-catalog` | Alias. |
| `/search?q=…` | `device-catalog` + `searchQuery` | |
| `/devices/:deviceId` | `repair-hub` | |
| `/devices/:deviceId/3d` | `3d-studio` | |
| `/devices/:deviceId/components/:componentId` | `3d-studio` + `componentId` | Deep link into isolation. |
| `/devices/:deviceId/repair/:guideId` | `repair-hub` + `guideId` | Opens guide viewer. |
| `/devices/:deviceId/diagnose` | `diagnostics` | |
| `/diagnostics` | `diagnostics` (+ `?device=`) | |
| `/ai`, `/ai-assistant` | `ai-assistant` (+ `?device=`) | Existing chat route. |
| `/diagnosis` | `diagnosis` (+ `?device=`) | Diagnostic showcase view. |
| `/dashboard`, `/workbench` | `dashboard` | `/workbench` also sets `isUserRepairsOpen` via query flag only in `?workbench=true` form; the path form sets view `dashboard`. |
| `/parts`, `/tools`, `/parts-tools` | `parts-tools` | |
| `/admin` | `landing` + `isAdminOpen` | The modal opens **over the landing page**, not over an admin view. |
| `?admin=true`, `?workbench=true`, `?ai=true`, `?help=true` | modal flags on any view | |
| unknown path | legacy fallback `?view=…&device=…&component=…&guide=…` | Falls back to `landing` + M31s. There is **no 404 state**. |

Trailing slashes are normalised (`replace(/\/+$/, '')`).

## 3. Three separate M31s hardcodings

The single-device default is not confined to `LandingPage.tsx`:

1. `LandingPage.tsx` — `heroProfile = getDeviceProfile('samsung-galaxy-m31s')`.
2. `utils/routing.ts` — `parseRoute()` returns `deviceId: 'samsung-galaxy-m31s'` for `/` and for the fallback; `buildRouteUrl()` defaults `devId` to `'samsung-galaxy-m31s'`.
3. `AIAssistantView.tsx` — `useState(deviceId || 'samsung-galaxy-m31s')` and the device dropdown lists 9 devices.

A data-driven featured-device change (D-1) must touch all three, or the page will still present M31s by default.

## 4. Navigation mechanics

- `App.tsx` keeps `activeView` in state, syncs to the URL with `window.history.pushState`, and listens for `popstate` to restore view, device, component, guide, search and modal flags.
- `DEVICE_PROFILE_MAP` (`App.tsx`) maps 15 catalogue IDs to kinematic profile IDs (most are identity; `apple-iphone-16-pro` → `iphone-16-pro-provisional`).
- Header is hidden on `landing` (the landing page renders its own navbar).
- `updateUrl()` skips writing when the target equals the current path, preventing duplicate history entries.

## 5. Static verification result

| Check | Result |
|---|---|
| Every `ActiveAppView` has a parser path | Yes |
| Every parser path maps to a real view member | Yes |
| Deep links carry component/guide IDs through `popstate` | Yes (code path present) |
| Unknown URLs produce a 404 | **No** — silent fallback to landing |
| Route rendering exercised at runtime | **Not verified** in this audit |

Runtime confirmation is deferred to the Phase 7 validation, or to a browser check once a dev server is authorised.

# 09 — Decisions Required Before Phase 2

Each decision is answered with audit evidence. Status is **PROPOSED** until the owner approves; none has been implemented.

---

## D-1 — Featured-device strategy

**Evidence:** only 3 of 42 devices satisfy profile + separable components + photography + guide: `apple-iphone-16-pro`, `valve-steam-deck-oled`, `samsung-galaxy-m31s`. M31s is currently hardcoded in three layers (`LandingPage`, `routing.ts`, `AIAssistantView`).

**Decision:** select the hero from the eligible set by a data rule, not a literal ID:

1. filter to `TEARDOWN_ELIGIBLE` rows in `device-matrix.csv`;
2. pick deterministically (e.g. stable rotation keyed by session/date) so the page is not a one-device showcase;
3. always link the full catalogue;
4. remove the M31s literal from routing defaults and the chat default, otherwise the hero rule is cosmetic.

**Open question for owner:** should the rotation include only the 3 eligible devices, or should the hero feature one device and the category strip carry the breadth? (Recommendation: one featured device per visit, rotated; breadth shown by the category strip and catalogue count.)

**Implementation note (Phase 3a):** `LandingHero` selects from the three eligible profiles, ordered by verified model completeness, with manual switching and per-session persistence. The M31s is no longer the hardcoded default. Owner sign-off still pending.

## D-2 — Teardown driver

**Decision:** keep the global `progress01` scalar and drive it with one GSAP timeline. Derive the active component from each component's `stepInterval` window. Do **not** build a second per-component animation system.

**Rationale:** `evaluateFrame` is pure and tested; guide sync, transport and tour already write `progress01`. A second timeline would duplicate state and break the zero-drift guarantee.

**Constraint:** this only yields a story for the 3 eligible devices. For the others the section must show an honest "interactive teardown not available — view photographs/specifications" state.

**Implementation note (Phase 3b):** the teardown is a sticky stage driven by the existing `progress01`, not a ScrollTrigger pin. Pin-spacing inside the app's `[data-landing-scroll]` container produced a 216 px offset, so progress is read from the section's scroll range instead. Reduced motion renders a static 58% state and removes the 320vh scroll range.

## D-3 — Right-to-left separation

**Decision:** implement horizontal separation as a **presentation-layer transform** (per-index −X offsets on the scene group), leaving profile `terminalPosition` data untouched.

**Evidence:** terminal displacement is Z-dominant in 13 of 15 profiles; iPhone is 14/28 Z vs 14/28 X; PS5 and Sony headphones are X-dominant. Editing profiles to force X would alter `/3d` framing, guide camera anchors and the kinematic test expectations.

**Spike required in Phase 4:** confirm the offset does not intersect neighbouring parts at full explosion, and that the 2D fallback has an equivalent layout.

**Implementation note (Phase 3b):** right-to-left separation is added in `ProceduralHardwareAssembly` behind a presentation flag, with the camera-aware direction supplied by the section. Profile `terminalPosition` values and the 3D Lab remain unchanged; the Lab renders its full model after the teardown.

## D-4 — Streaming

**Evidence:** no `StreamingHttpResponse`, `EventSource` or `text/event-stream` anywhere. `AIAssistantView` posts and waits.

**Decision:** add **one** conversational endpoint (server-side, provider key stays server-side) and keep `/api/diagnosis`, `/api/ai/diagnose`, `/api/ai/device-assistant` unchanged. Stream via SSE **only if** the Gemini SDK path supports it cleanly in this Django setup; otherwise return a normal response and show an honest processing state.

**Forbidden:** fake token-by-token animation of a response that has already arrived, or claiming "streaming" when it is not.

## D-5 — Chat history and seeded content

**Decision:** delete the three hardcoded threads and the two opening messages. Chat starts empty with suggested questions. Persist the current session in memory/`sessionStorage` unless a backend conversation model is explicitly approved.

**Rationale:** the brief forbids fake data; the current view presents fabricated history as the user's own.

## D-6 — R3F / drei / shadcn / 21st.dev

**Decision:** do not add React Three Fiber or drei. Reuse `FixMateStudioScene` and `evaluateFrame`. Do not add shadcn as a dependency layer; Lucide + existing Motion cover the UI needs. 21st.dev is a design reference only — any pattern borrowed is reimplemented in the existing stack.

## D-7 — Robot face technology

**Decision:** SVG + CSS + Motion, driven by an explicit state machine:

```
idle -> listening -> thinking -> speaking -> happy
                  -> confused | sorry | error
idle (timeout) -> sleeping
```

States are set by real chat state (focus, submit, response received, error, inactivity). Reduced motion disables blinking and eye travel, not the state change. No canvas, no Three.js, no full-body character. Size fixed inside the chat header.

## D-8 — Missing photography

**Decision:** every image slot has three honest states: `VERIFIED PHOTO`, `UNVERIFIED — NOT SHOWN`, `UNAVAILABLE`. No stock substitution, no cross-device reuse, no render presented as a photograph. The 23 Unsplash rows and 135 client fallbacks are removed from device presentation.

**Implementation note (Phase 3a):** the hero, guide cards and dark CTA no longer request Unsplash imagery; guides are fetched from the API and link only to records that exist.

**Implementation note (Phase 3c):** migration `0005` marks every `DeviceImage` row unverified and clears `has_real_images`, because the audit established zero verified photographs. The serializers withhold unverified URLs and `hero_image`; catalogue cards, the repair hub and the 3D studio render D-8 availability tiles instead. All 135 Unsplash fallbacks and the cross-device iPhone media default are removed. **Implementation note (Phase 3d):** the parts catalogue, AI diagnosis reference tiles, dashboard avatar/device thumbnail and repair-history rows now use the same availability states and initials. The frontend source contains zero `images.unsplash.com` URLs.

**Provenance review (Phase 3e):** local files stay UNVERIFIED until an admin records source, licence and attribution in Admin Control Center → Photo Provenance, confirms the file shows the named device, and approves it. Approvals are written to `AdminAuditLog` and recompute `Device.has_real_images`; rejections require a note and leave the photo hidden. Only locally hosted files can be approved, so a stock or remote URL cannot become VERIFIED. No database rows have been approved yet — the queue currently holds 158 unreviewed photographs, and review remains a human judgement because local filenames do not prove what an image depicts.

**AI assistant (Phase 3g):** the chat selector loads the full catalogue (42 devices) instead of a hardcoded subset. Gemini calls use a fast interactive model first (`GEMINI_FAST_MODEL`, default `gemini-3-flash-preview`) with a 12-second per-model timeout, then the configured/fallback models; if all fail, the verified deterministic engine answers so device information is still returned. The assistant endpoint is grounded in the selected device's specifications and verified components/guides. `api.env.txt` is loaded explicitly but is no longer tracked in Git; keys belong in the ignored `backend/.env`.

**Staff access (Phase 3f):** every `/api/admin/*` route now requires an authenticated `is_staff` Django user, and the Admin Control Center renders a staff sign-in gate instead of admin content until that session exists. Login is session-based and CSRF-protected; unsafe admin requests require the `csrftoken` header. The previous `DevAuthBackend`, which accepted known development passwords for `admin`, has been removed. Staff accounts are managed with Django (`createsuperuser` / `changepassword`), and unauthenticated or non-staff requests are rejected before any admin action runs. Sign-in is throttled durably in the database: five failed attempts within 15 minutes lock that username and the requesting IP for 15 minutes, return a generic `429` with `Retry-After`, and write a `STAFF_LOGIN_LOCKED` audit entry. A successful sign-in clears the failure window. Staff can review every decision in Admin Control Center → Decision Log (`GET /api/admin/audit/photo-review/`), newest first, filtered by verified or rejected; each row shows device, image type, reviewer, server timestamp and note, and entries remain after a photo record is deleted.

## D-9 — Landing composition

**Decision:** keep `LandingPage.tsx` as the orchestrator and extract new sections into components. Preserve its existing props contract (`onNavigate`, `onOpenAIDiagnosis`, `onOpenUserRepairs`) so `App.tsx` routing does not change.

**Implementation note (Phase 3a):** `LandingPage.tsx` remains the orchestrator; the hero was extracted to `LandingHero.tsx` with the existing props contract unchanged.

## D-10 — Baseline safety net (new, from audit)

**Evidence:** `git rev-parse` → not a repository.

**Decision:** before any Phase 2 edit, create a baseline: `git init` + first commit, or a zip snapshot outside the project. Confirm `.env`, `db.sqlite3`, `node_modules`, `dist`, `chrome-temp` are excluded. Without this, preservation claims cannot be diffed.

---

## Summary

| ID | Status | Blocks |
|---|---|---|
| D-1 | proposed | landing hero, routing defaults, chat default |
| D-2 | proposed | teardown architecture |
| D-3 | proposed | teardown visuals, 2D fallback |
| D-4 | proposed | chat backend |
| D-5 | proposed | chat UI |
| D-6 | proposed | dependency list |
| D-7 | proposed | robot face |
| D-8 | proposed | all imagery |
| D-9 | proposed | landing structure |
| D-10 | **required now** | any edit at all |

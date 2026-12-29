# 04 — AI Inventory

**Files:** `backend/api/gemini_service.py` (664 lines), `backend/api/views.py`, `backend/api/urls.py`,
`frontend/src/services/api.ts` (1,392 lines), `AIAssistantView.tsx`, `AIDiagnosisModal.tsx`, `AIDiagnosisView.tsx`.

---

## 1. Endpoints

| Endpoint | Method | Inputs | Backend behaviour | Output |
|---|---|---|---|---|
| `/api/diagnosis`, `/api/diagnosis/`, `/api/ai/diagnose/` | POST (GET returns service info) | `device_id`/`device` (required), `problem`/`query`/`symptom`, `component_key`, `images` (multipart or base64), `model` | Validates images, calls `call_gemini_diagnosis`, falls back to a deterministic engine | grounds causes, checks, guides, safety, status |
| `/api/ai/visual-inspect/` | POST | `device_id`, `image`, `defect_hint`, `notes` | **Keyword → fixed defect table** (see §3) | defect type, component, tools, confidence number |
| `/api/ai/device-assistant/` | POST | `device_id`, `query` (required), `component_key` | **Keyword heuristics only** (see §2) | confirmed facts, probable causes, checklist, safety, guides |
| `/api/diagnoses/evaluate/` | POST | device, symptom, tests conducted | Deterministic status evaluation (5-state enum) | diagnosis case |
| `/api/devices/:id/diagnostic-tests/` | GET | — | Test library | tests |

All four AI-ish endpoints are `AllowAny` (REST_FRAMEWORK default) and CORS is open.

## 2. The existing "assistant" is not an LLM

`ai_device_assistant` (`views.py:1126`) contains **no Gemini call**. It:

1. requires a non-empty `query`,
2. lowercases it and matches keywords (`heat/hot/thermal`, `battery/charge/power`, `screen/display/touch`, else),
3. returns one of four hardcoded cause/check/safety blocks,
4. appends up to 3 guide titles for the selected device.

Consequences for the chat redesign:

- It cannot answer a novel question, hold a conversation, or use the uploaded image.
- It accepts no history parameter — every call is stateless.
- Its docstring ("Device-aware conversational AI assistant") overstates what it does.
- Wiring a robot face and a premium chat UI to this endpoint would present canned text as an intelligent assistant. The brief forbids that.

**A real chat requires either a new conversational endpoint that calls Gemini, or extending this one backward-compatibly.** The existing diagnosis pipeline (`call_gemini_diagnosis`) already has the provider plumbing to reuse.

## 3. "Visual hardware inspection" is a keyword table

`ai_visual_hardware_inspection` (`views.py:732`) maps keywords in `defect_hint`/`notes` to one of seven defect types, then looks up a **hardcoded per-device dictionary** containing component key, component name, subsystem, tool list and a number:

```
'apple-iphone-16-pro' -> CRACKED_DISPLAY -> (..., 89)
'samsung-galaxy-m31s' -> SWOLLEN_BATTERY -> (..., 95)
```

The number is returned as a confidence percentage. It is **not derived from the image**; the image payload is accepted and not analysed in the code path. This must not be surfaced in the redesign as AI photo analysis, and the numbers must not be shown as measured confidence.

## 4. Diagnosis pipeline (the real Gemini path)

`call_gemini_diagnosis`:

- Resolves the device by id, exact model, partial model or model number (`resolve_device`).
- Builds grounded context from `Device`, `DeviceComponent`, `RepairGuide`, `DeviceProblem`, `SafetyInstruction`, `DiagnosticTest`.
- Sends text + validated images.
- Tries candidate models (up to 2 attempts), then logs and calls `run_deterministic_fallback_diagnosis`.
- Fallback returns a structured, evidence-limited result rather than failing the request.

Image handling (`validate_and_process_image`):

| Rule | Value |
|---|---|
| Max upload | 10 MB |
| Max dimension | 1600 px (LANCZOS thumbnail) |
| Formats | JPEG, PNG, WebP (verified by Pillow, not by declared MIME) |
| EXIF | stripped via re-save / `exif_transpose` |
| Transport | multipart files **or** base64 data URL |

Server-side resizing exists; the **client still uploads the original as base64**, so a 9 MB phone photo becomes ~12 MB of JSON before the server shrinks it. Chat redesign should compress client-side before send.

## 5. Provider configuration

| Variable | Default | Where read |
|---|---|---|
| `GEMINI_API_KEY` | empty | `gemini_service.get_gemini_api_key()` |
| `GEMINI_MODEL` | `gemini-3.8-flash` | fast path |
| `GEMINI_COMPLEX_MODEL` | `gemini-3.1-pro-preview` | complex path |

Loaded with `python-dotenv` from `backend/.env`, then project `.env`, then process env. No key is present in `frontend/src` (verified by search) — the key stays server-side. The audit did not read or print any secret value.

Observed provider state during the audit: `gemini-3.8-flash` returned **503 UNAVAILABLE** on attempt 1. The fallback path exists for exactly this case, but the Django test suite does not mock it and therefore hangs.

## 6. Frontend client

| Behaviour | Present? |
|---|---|
| `runAIDiagnosis()` → `/diagnosis/`, retry alias `/ai/diagnose/` | yes |
| Request timeout / `AbortController` | **no** |
| Streaming / SSE | **no** |
| Client-side image compression before base64 | **no** |
| Fallback visual diagnosis computed client-side | yes (`buildFallbackVisualDiagnosis`) |
| Duplicate-submit guard | `isGenerating` flag in `AIAssistantView` |

## 7. The existing chat view (`AIAssistantView.tsx`, 484 lines)

Already present: header, device selector (9 devices), thread sidebar (3 hardcoded threads), message list (2 hardcoded opening messages), image attach, send, typing state, suggested actions.

Missing or wrong for the brief:

- No robot face of any kind.
- Hardcoded conversation history presented as the user's own history — must be removed, not restyled.
- Device dropdown lists 9 devices, not the 42-device catalogue.
- No streaming, cancellation, retry, or error-state expression.
- No conversation persistence; no multi-turn context is sent.
- The reply formatter assumes diagnosis-shaped JSON (`possible_causes`), not free conversation.

## 8. What can be reused vs. added

**Reuse unchanged:** image validation, `resolve_device`, Gemini client plumbing, deterministic fallback, guide/safety/component retrieval, `runAIDiagnosis` for the diagnosis feature.

**Add (smallest backward-compatible surface):**
1. A conversational route that accepts message history and returns a chat answer (new, additive; existing routes untouched).
2. Optional SSE for that route, or an honest non-streaming "thinking" state.
3. Client-side image downscaling and an abort/timeout path.
4. Real chat state (messages from the session only), plus the robot expression state machine.

**Must not:** present `ai_device_assistant` heuristic text as a conversational model, or present `ai_visual_hardware_inspection` confidences as image analysis.

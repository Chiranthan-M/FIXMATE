"""Test helpers for hermetic FixMate API tests.

The diagnosis pipeline calls Google Gemini whenever GEMINI_API_KEY is present.
Tests must not depend on a live provider, so ``isolate_gemini`` forces the
deterministic engine. The SDK request path is covered separately by a test that
mocks ``google.genai.Client`` rather than the network.
"""

from unittest.mock import patch


def isolate_gemini(test_case):
    """Force ``call_gemini_diagnosis`` onto the deterministic fallback path.

    Patches the key getter for the lifetime of the test case, so a developer
    machine with a real key configured still runs offline and deterministically.
    """
    patcher = patch('api.gemini_service.get_gemini_api_key', return_value='')
    patcher.start()
    test_case.addCleanup(patcher.stop)
    return patcher

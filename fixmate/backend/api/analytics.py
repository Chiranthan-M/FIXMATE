"""Product analytics helpers shared by public endpoints.

Events are intentionally small and privacy-light: a kind, a key/label and a
small metadata dict. They power the admin charts without storing user content.
"""

from .models import PlatformEvent


def track_event(kind: str, key: str = '', label: str = '', metadata: dict | None = None) -> None:
    try:
        PlatformEvent.objects.create(
            kind=kind,
            key=(key or '')[:128],
            label=(label or '')[:256],
            metadata=metadata or {},
        )
    except Exception:
        # Analytics must never break the request it is attached to.
        pass

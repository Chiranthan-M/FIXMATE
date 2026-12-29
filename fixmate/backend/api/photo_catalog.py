"""Apply the curated, provenance-backed photograph catalogue.

Only entries in ``verified_photo_data`` are imported. Every one has a recorded
Commons source page, licence and attribution, and has been visually matched to
the named device. Stock imagery must never be added to that module.
"""

from django.utils import timezone

from .models import Device, DeviceImage
from .verified_photo_data import VERIFIED_PHOTOS


def apply_verified_photos():
    """Create or refresh verified hero images and recompute device flags."""
    applied = 0
    reviewed_at = timezone.now()

    for photo in VERIFIED_PHOTOS:
        device = Device.objects.filter(id=photo['device_id']).first()
        if device is None:
            continue

        DeviceImage.objects.update_or_create(
            device=device,
            url=photo['url'],
            defaults={
                'image_type': photo.get('image_type', 'hero'),
                'caption': photo.get('caption', ''),
                'source': photo.get('source', ''),
                'original_source_url': photo.get('original_source_url', ''),
                'license': photo.get('license', ''),
                'attribution': photo.get('attribution', ''),
                'is_verified': True,
                'review_status': 'verified',
                'reviewed_by': 'Catalogue photo audit',
                'reviewed_at': reviewed_at,
                'review_notes': (
                    'Model-specific photograph visually matched and licence '
                    'checked against the linked Commons source page.'
                ),
                'width': photo.get('width', 1200),
                'height': photo.get('height', 900),
            },
        )
        Device.objects.filter(id=device.id).update(has_real_images=True)
        applied += 1

    return applied

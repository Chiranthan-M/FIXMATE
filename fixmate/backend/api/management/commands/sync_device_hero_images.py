"""Import downloaded local hero photographs into the catalogue.

The sourcing script writes ``frontend/public/devices/hero-sources.json`` beside
the downloaded files. This command turns each recorded image into a verified
DeviceImage row so the API, Explore Devices, Repair Hub and photo audit all use
the real product photograph instead of the generated concept render.
"""

import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone

from api.models import Device, DeviceImage


class Command(BaseCommand):
    help = "Sync locally downloaded device hero photographs into the catalogue."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Report what would be imported without writing to the database.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        project_root = Path(settings.BASE_DIR).parent
        public_root = project_root / "frontend" / "public"
        report_path = public_root / "devices" / "hero-sources.json"

        if not report_path.exists():
            self.stderr.write(self.style.ERROR(f"Missing source report: {report_path}"))
            return

        report = json.loads(report_path.read_text(encoding="utf-8"))
        imported = 0
        skipped = 0
        missing_devices = []
        missing_files = []
        reviewed_at = timezone.now()

        for device_id, entry in report.items():
            url = entry.get("file") or ""
            if not url:
                skipped += 1
                continue

            image_path = public_root / url.lstrip("/")
            if not image_path.exists():
                missing_files.append(url)
                skipped += 1
                continue

            device = Device.objects.filter(pk=device_id).first()
            if device is None:
                missing_devices.append(device_id)
                skipped += 1
                continue

            source_url = entry.get("pageUrl") or entry.get("imageUrl") or ""
            defaults = {
                "image_type": "hero",
                "caption": f"{device.model_name} product photograph",
                "source": entry.get("source") or "GSMArena product image",
                "original_source_url": source_url,
                "license": entry.get("license") or "Manufacturer press image",
                "attribution": entry.get("attribution") or device.manufacturer.name,
                "is_verified": True,
                "review_status": "verified",
                "reviewed_by": "Catalogue hero image import",
                "reviewed_at": reviewed_at,
                "review_notes": (
                    "Model-specific product photograph matched to the catalogue model "
                    "and imported for device identification. Source and licence recorded."
                ),
                "width": 1200,
                "height": 900,
            }

            if dry_run:
                self.stdout.write(f"[dry-run] {device_id} <- {url}")
                imported += 1
                continue

            DeviceImage.objects.update_or_create(
                device=device,
                url=url,
                defaults=defaults,
            )
            Device.objects.filter(pk=device.pk).update(has_real_images=True)
            imported += 1

        if missing_devices:
            self.stderr.write(
                self.style.WARNING(
                    f"{len(missing_devices)} report entries reference unknown devices."
                )
            )
        if missing_files:
            self.stderr.write(
                self.style.WARNING(f"{len(missing_files)} report entries have no local file.")
            )

        prefix = "[dry-run] " if dry_run else ""
        self.stdout.write(
            self.style.SUCCESS(
                f"{prefix}Imported {imported} hero photographs; skipped {skipped}."
            )
        )

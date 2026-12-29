from django.core.management.base import BaseCommand

from api.photo_catalog import apply_verified_photos


class Command(BaseCommand):
    help = 'Imports the curated verified device photographs with provenance'

    def handle(self, *args, **options):
        applied = apply_verified_photos()
        self.stdout.write(
            self.style.SUCCESS(f'Synchronised {applied} verified device photographs')
        )

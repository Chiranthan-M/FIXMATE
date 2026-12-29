from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
import os


class Command(BaseCommand):
    help = "Create or update a FixMate admin account from ADMIN_EMAIL / ADMIN_PASSWORD."

    def add_arguments(self, parser):
        parser.add_argument('--email', default=os.environ.get('ADMIN_EMAIL', 'admin@fixmate.local'))
        parser.add_argument('--password', default=os.environ.get('ADMIN_PASSWORD', ''))
        parser.add_argument('--name', default=os.environ.get('ADMIN_NAME', 'FixMate Admin'))

    def handle(self, *args, **options):
        email = (options['email'] or '').strip().lower()
        password = options['password']
        if not email:
            self.stderr.write(self.style.ERROR('ADMIN_EMAIL is required.'))
            return
        if len(password) < 8:
            self.stderr.write(self.style.ERROR('ADMIN_PASSWORD must be at least 8 characters.'))
            return

        users = get_user_model()
        user = users.objects.filter(username__iexact=email).first() or users.objects.filter(email__iexact=email).first()
        created = user is None
        if created:
            user = users.objects.create_user(username=email, email=email, password=password)
        else:
            user.set_password(password)
            # Keep the username aligned with the email so email sign-in works.
            if not users.objects.filter(username__iexact=email).exclude(id=user.id).exists():
                user.username = email
        user.email = email
        user.first_name = options['name'][:150]
        user.is_staff = True
        user.is_superuser = True
        user.is_active = True
        user.save()

        action = 'Created' if created else 'Updated'
        self.stdout.write(self.style.SUCCESS(f'{action} admin account {email} (staff + superuser).'))

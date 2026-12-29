"""Admin-only SQLite backup and restore controls.

Backups are streamed from a temporary snapshot and never retained by the
server. Restores validate the uploaded SQLite file, take a safety snapshot and
roll back automatically if the copy fails. Both actions are audit-logged.
"""

import logging
import os
import sqlite3
import tempfile
from pathlib import Path

from django.contrib.sessions.models import Session
from django.db import connections
from django.http import FileResponse
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

from .models import AdminAuditLog
from .roles import ROLE_ADMIN, ROLE_SUPER_ADMIN, has_role

logger = logging.getLogger(__name__)

BACKUP_CONFIRMATION = 'BACKUP'
RESTORE_CONFIRMATION = 'RESTORE'
MAX_RESTORE_BYTES = 50 * 1024 * 1024
REQUIRED_TABLES = {
    'auth_user',
    'django_migrations',
    'django_session',
    'api_device',
    'api_adminauditlog',
    'api_stafftwofactor',
}


class _TemporaryFileResponse(FileResponse):
    """FileResponse that removes its temporary snapshot after streaming."""

    def __init__(self, path, **kwargs):
        self._cleanup_path = Path(path)
        super().__init__(open(path, 'rb'), **kwargs)

    def close(self):
        try:
            return super().close()
        finally:
            if self._cleanup_path:
                try:
                    self._cleanup_path.unlink(missing_ok=True)
                except OSError:
                    logger.warning('Could not remove temporary database backup.')
                self._cleanup_path = None


def _database_path():
    config = connections['default'].settings_dict
    if config.get('ENGINE') != 'django.db.backends.sqlite3':
        return None
    name = config.get('NAME')
    if not name or str(name) == ':memory:':
        return None
    return Path(name)


def _inspect_database(path):
    """Return (valid, reason) for a candidate FixMate SQLite database."""
    try:
        connection = sqlite3.connect(str(path), timeout=15)
        try:
            check = connection.execute('PRAGMA integrity_check').fetchone()
            if not check or str(check[0]).lower() != 'ok':
                return False, 'The SQLite integrity check failed.'
            tables = {
                row[0]
                for row in connection.execute(
                    "SELECT name FROM sqlite_master WHERE type = 'table'"
                ).fetchall()
            }
        finally:
            connection.close()
    except sqlite3.DatabaseError:
        return False, 'The uploaded file is not a readable SQLite database.'

    missing = sorted(REQUIRED_TABLES - tables)
    if missing:
        return False, 'This file is not a complete FixMate database backup.'
    return True, ''


def _copy_database(source_path, destination_path):
    """Copy a SQLite database using SQLite's consistent online backup API."""
    source = sqlite3.connect(str(source_path), timeout=30)
    destination = sqlite3.connect(str(destination_path), timeout=30)
    try:
        source.execute('PRAGMA busy_timeout = 30000')
        destination.execute('PRAGMA busy_timeout = 30000')
        source.backup(destination)
        destination.commit()
    finally:
        destination.close()
        source.close()


def _remove_sidecars(path):
    for suffix in ('-wal', '-shm'):
        sidecar = Path(f'{path}{suffix}')
        try:
            sidecar.unlink(missing_ok=True)
        except OSError:
            logger.warning('Could not remove stale SQLite sidecar %s', suffix)


def _audit(request, action, entity_id, details=None):
    try:
        AdminAuditLog.objects.create(
            action=action,
            entity_type='Database',
            entity_id=entity_id,
            details={'changed_by': request.user.get_username(), **(details or {})},
        )
    except Exception:
        logger.exception('Could not record database audit action %s', action)


def _administrator(user):
    return has_role(user, ROLE_SUPER_ADMIN, ROLE_ADMIN)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_database_backup(request):
    if not _administrator(request.user):
        return Response({'error': 'Only administrators can download database backups.'}, status=status.HTTP_403_FORBIDDEN)
    if (request.data.get('confirmation') or '').strip() != BACKUP_CONFIRMATION:
        return Response(
            {'error': 'Type BACKUP to confirm this database download.', 'code': 'CONFIRMATION_REQUIRED'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    database_path = _database_path()
    if not database_path or not database_path.is_file():
        return Response({'error': 'The SQLite database file is unavailable.'}, status=status.HTTP_400_BAD_REQUEST)

    temporary = tempfile.NamedTemporaryFile(prefix='fixmate-backup-', suffix='.sqlite3', delete=False)
    temporary_path = Path(temporary.name)
    temporary.close()
    try:
        _copy_database(database_path, temporary_path)
        valid, reason = _inspect_database(temporary_path)
        if not valid:
            raise RuntimeError(reason)
        try:
            os.chmod(temporary_path, 0o600)
        except OSError:
            pass

        filename = f"fixmate-backup-{timezone.now().strftime('%Y%m%d-%H%M%S')}.sqlite3"
        size = temporary_path.stat().st_size
        _audit(request, 'BACKUP_DATABASE', 'sqlite', {'filename': filename, 'size_bytes': size})
        response = _TemporaryFileResponse(
            temporary_path,
            as_attachment=True,
            filename=filename,
            content_type='application/vnd.sqlite3',
        )
        response['Cache-Control'] = 'no-store'
        response['X-Content-Type-Options'] = 'nosniff'
        return response
    except Exception:
        try:
            temporary_path.unlink(missing_ok=True)
        except OSError:
            logger.warning('Could not remove failed database backup temporary file.')
        logger.exception('Database backup failed')
        return Response({'error': 'The database backup could not be created.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_database_restore(request):
    if not _administrator(request.user):
        return Response({'error': 'Only administrators can restore database backups.'}, status=status.HTTP_403_FORBIDDEN)
    if (request.data.get('confirmation') or '').strip() != RESTORE_CONFIRMATION:
        return Response(
            {'error': 'Type RESTORE to confirm replacing the live database.', 'code': 'CONFIRMATION_REQUIRED'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    upload = request.FILES.get('database')
    if not upload:
        return Response({'error': 'Choose a .sqlite3 database backup to restore.'}, status=status.HTTP_400_BAD_REQUEST)
    if upload.size <= 0 or upload.size > MAX_RESTORE_BYTES:
        return Response({'error': 'The backup must be between 1 byte and 50 MB.'}, status=status.HTTP_400_BAD_REQUEST)

    database_path = _database_path()
    if not database_path or not database_path.is_file():
        return Response({'error': 'The SQLite database file is unavailable.'}, status=status.HTTP_400_BAD_REQUEST)

    header = upload.read(16)
    upload.seek(0)
    if not header.startswith(b'SQLite format 3\x00'):
        return Response({'error': 'The uploaded file is not a SQLite database.'}, status=status.HTTP_400_BAD_REQUEST)

    upload_temp = tempfile.NamedTemporaryFile(prefix='fixmate-restore-upload-', suffix='.sqlite3', delete=False)
    upload_path = Path(upload_temp.name)
    safety_temp = tempfile.NamedTemporaryFile(prefix='fixmate-restore-safety-', suffix='.sqlite3', delete=False)
    safety_path = Path(safety_temp.name)
    safety_temp.close()
    try:
        written = 0
        for chunk in upload.chunks():
            written += len(chunk)
            if written > MAX_RESTORE_BYTES:
                return Response({'error': 'The backup must be 50 MB or smaller.'}, status=status.HTTP_400_BAD_REQUEST)
            upload_temp.write(chunk)
        upload_temp.close()

        valid, reason = _inspect_database(upload_path)
        if not valid:
            return Response({'error': reason}, status=status.HTTP_400_BAD_REQUEST)

        # A consistent snapshot of the current database makes a failed restore reversible.
        try:
            _copy_database(database_path, safety_path)
            backup_valid, _ = _inspect_database(safety_path)
        except Exception:
            logger.exception('Could not create a database restore safety snapshot')
            return Response({'error': 'A safety snapshot could not be created; restore was cancelled.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        if not backup_valid:
            return Response({'error': 'A safety snapshot could not be verified; restore was cancelled.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        connections.close_all()
        _remove_sidecars(database_path)
        try:
            _copy_database(upload_path, database_path)
            restored_valid, restore_reason = _inspect_database(database_path)
            if not restored_valid:
                raise RuntimeError(restore_reason)
        except Exception:
            logger.exception('Database restore failed; attempting rollback')
            try:
                connections.close_all()
                _remove_sidecars(database_path)
                _copy_database(safety_path, database_path)
                rollback_valid, _ = _inspect_database(database_path)
                if not rollback_valid:
                    raise RuntimeError('Rollback database validation failed.')
            except Exception:
                logger.exception('Database restore rollback failed')
                _audit(request, 'RESTORE_DATABASE_FAILED', 'sqlite', {'rollback': 'failed'})
                return Response(
                    {'error': 'The restore failed and automatic rollback also failed. The server needs operator attention.'},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR,
                )
            _audit(request, 'RESTORE_DATABASE_FAILED', 'sqlite', {'rollback': 'succeeded'})
            return Response(
                {'error': 'The restore failed. The previous database was restored automatically.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # The restored file may contain old authenticated sessions. Invalidate them all.
        connections.close_all()
        try:
            Session.objects.all().delete()
        except Exception:
            logger.exception('Could not clear restored sessions')
        try:
            request.session.flush()
        except Exception:
            logger.exception('Could not clear the current admin session')

        _audit(request, 'RESTORE_DATABASE', 'sqlite', {'size_bytes': written})
        return Response({'restored': True, 'signed_out': True})
    finally:
        for handle in (upload_temp, safety_temp):
            try:
                handle.close()
            except Exception:
                pass
        upload_path.unlink(missing_ok=True)
        safety_path.unlink(missing_ok=True)

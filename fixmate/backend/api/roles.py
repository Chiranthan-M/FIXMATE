"""Group-backed admin roles.

Roles use Django auth groups so no schema change is needed. Superuser always
maps to Super Admin; staff without a group maps to Admin for backwards
compatibility with the existing single-admin account.
"""

from django.contrib.auth.models import Group

ROLE_SUPER_ADMIN = 'Super Admin'
ROLE_ADMIN = 'Admin'
ROLE_CONTENT_MANAGER = 'Content Manager'
ROLE_TECHNICAL_EDITOR = 'Technical Editor'
ROLE_ANALYST = 'Analyst'
ROLE_USER = 'User'

ADMIN_ROLES = [
    ROLE_SUPER_ADMIN,
    ROLE_ADMIN,
    ROLE_CONTENT_MANAGER,
    ROLE_TECHNICAL_EDITOR,
    ROLE_ANALYST,
]
ALL_ROLES = ADMIN_ROLES + [ROLE_USER]


def role_for_user(user) -> str:
    if not user:
        return ROLE_USER
    if user.is_superuser:
        return ROLE_SUPER_ADMIN
    group = user.groups.filter(name__in=ADMIN_ROLES).values_list('name', flat=True).first()
    if group:
        return group
    return ROLE_ADMIN if user.is_staff else ROLE_USER


def has_role(user, *roles: str) -> bool:
    """True when an authenticated staff user holds one of the given roles."""
    if not user or not getattr(user, 'is_authenticated', False) or not user.is_staff:
        return False
    return role_for_user(user) in roles


def assign_role(user, role: str) -> None:
    if role not in ALL_ROLES:
        raise ValueError('Unknown role')

    user.is_superuser = role == ROLE_SUPER_ADMIN
    user.is_staff = role != ROLE_USER
    user.save(update_fields=['is_superuser', 'is_staff'])

    user.groups.remove(*Group.objects.filter(name__in=ADMIN_ROLES))
    if role in ADMIN_ROLES and role not in (ROLE_SUPER_ADMIN, ROLE_ADMIN):
        group, _ = Group.objects.get_or_create(name=role)
        user.groups.add(group)

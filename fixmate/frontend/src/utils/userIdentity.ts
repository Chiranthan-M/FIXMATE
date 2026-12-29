import type { AuthUser } from '../services/api';

export interface IdentityLike {
  name?: string;
  email?: string;
  username?: string;
}

const titleCase = (value: string) =>
  value.replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Account name, falling back to the email local part. */
export function displayName(user?: IdentityLike | null): string {
  const name = (user?.name || '').trim();
  if (name) return name;
  const email = (user?.email || user?.username || '').trim();
  const local = email.split('@')[0];
  return local ? titleCase(local) : 'FixMate member';
}

export function displayEmail(user?: IdentityLike | null): string {
  return (user?.email || user?.username || '').trim();
}

/** Two-letter avatar derived from the account, never a hardcoded face. */
export function avatarInitials(user?: IdentityLike | null): string {
  const source = displayName(user).trim();
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return 'FX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = ['#e3584b', '#3478f6', '#0f8f7a', '#8b5cf6', '#b7791f', '#475569'];

/** Stable account colour so the same user always gets the same avatar tone. */
export function avatarTone(user?: IdentityLike | null): string {
  const key = displayEmail(user) || displayName(user);
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export type { AuthUser };

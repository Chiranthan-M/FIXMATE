const GUEST_KEY = 'fixmate.guest-session';

/** Guest mode lives only for this browser tab; closing it ends the session. */
export function isGuestSession(): boolean {
  try {
    return window.sessionStorage.getItem(GUEST_KEY) === '1';
  } catch {
    return false;
  }
}

export function startGuestSession(): void {
  try {
    window.sessionStorage.setItem(GUEST_KEY, '1');
  } catch {
    /* storage unavailable - guest mode still works for this render */
  }
}

export function endGuestSession(): void {
  try {
    window.sessionStorage.removeItem(GUEST_KEY);
  } catch {
    /* ignore */
  }
}

/** Account-owned data must never be read by, or shown to, a guest. */
export function readAccountStorage(key: string): string | null {
  if (isGuestSession()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeAccountStorage(key: string, value: string): void {
  if (isGuestSession()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function clearAccountStorage(key: string): void {
  if (isGuestSession()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

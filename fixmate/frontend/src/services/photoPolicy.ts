/**
 * D-8 photo policy: a slot is only VERIFIED when a file has documented
 * provenance. Stock URLs and unverified files are never substituted.
 */
export type PhotoAvailability = 'VERIFIED' | 'CONCEPT' | 'UNVERIFIED' | 'UNAVAILABLE';

export const STOCK_PHOTO_PATTERN = /images\.unsplash\.com/i;

export function isStockPhotoUrl(url?: string | null): boolean {
  return Boolean(url && STOCK_PHOTO_PATTERN.test(url));
}

export function resolvePhotoAvailability(
  url?: string | null,
  isVerified?: boolean
): PhotoAvailability {
  if (!url) return 'UNAVAILABLE';
  if (!isVerified || isStockPhotoUrl(url)) return 'UNVERIFIED';
  return 'VERIFIED';
}

export const PHOTO_STATE_COPY: Record<PhotoAvailability, { label: string; detail: string }> = {
  VERIFIED: {
    label: 'Verified photo',
    detail: 'Provenance and licence recorded.'
  },
  CONCEPT: {
    label: '2D concept render',
    detail: 'Generated illustration for the catalogue; not a photograph.'
  },
  UNVERIFIED: {
    label: 'Unverified — not shown',
    detail: 'A file exists, but its provenance is not established.'
  },
  UNAVAILABLE: {
    label: 'Photo unavailable',
    detail: 'No verified photograph is on record for this device.'
  }
};

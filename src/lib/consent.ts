/**
 * Analytics consent (docs/SEO-ANALYTICS.md). Pure helpers over a Storage-like object, so the
 * browser script and the unit tests share them. Storage that throws counts as "no choice yet".
 */
export type Consent = 'granted' | 'denied' | 'unset';

/** localStorage key holding the visitor's analytics choice. */
export const CONSENT_KEY = 'wm:consent';

export function readConsent(storage: Pick<Storage, 'getItem'> | null): Consent {
  try {
    const value = storage?.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : 'unset';
  } catch {
    return 'unset';
  }
}

/** Saves the choice; 'unset' removes it. Storage errors are swallowed (the choice lasts this page). */
export function writeConsent(
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null,
  value: Consent,
): void {
  try {
    if (value === 'unset') storage?.removeItem(CONSENT_KEY);
    else storage?.setItem(CONSENT_KEY, value);
  } catch {
    // Private mode or blocked storage: nothing to persist.
  }
}

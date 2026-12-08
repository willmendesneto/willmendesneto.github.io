import { describe, expect, it } from 'vitest';
import { CONSENT_KEY, readConsent, writeConsent, type Consent } from '../../src/lib/consent';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const throwing = {
  getItem: (): string | null => {
    throw new Error('SecurityError');
  },
  setItem: (): void => {
    throw new Error('QuotaExceededError');
  },
  removeItem: (): void => {
    throw new Error('SecurityError');
  },
};

describe('consent storage', () => {
  it('uses the wm:consent key', () => {
    expect(CONSENT_KEY).toBe('wm:consent');
  });

  it('defaults to unset', () => {
    expect(readConsent(memoryStorage())).toBe('unset');
    expect(readConsent(null)).toBe('unset');
  });

  it.each<Consent>(['granted', 'denied'])('round-trips %s', (value) => {
    const storage = memoryStorage();
    writeConsent(storage, value);
    expect(storage.data.get(CONSENT_KEY)).toBe(value);
    expect(readConsent(storage)).toBe(value);
  });

  it('writing unset clears the stored choice', () => {
    const storage = memoryStorage({ [CONSENT_KEY]: 'granted' });
    writeConsent(storage, 'unset');
    expect(storage.data.has(CONSENT_KEY)).toBe(false);
    expect(readConsent(storage)).toBe('unset');
  });

  it.each(['yes', '', 'GRANTED', '{"granted":true}', 'unset'])(
    'corrupt value %j is unset',
    (raw) => {
      expect(readConsent(memoryStorage({ [CONSENT_KEY]: raw }))).toBe('unset');
    },
  );

  it('throwing storage reads as unset and writes are swallowed', () => {
    expect(readConsent(throwing)).toBe('unset');
    expect(() => writeConsent(throwing, 'granted')).not.toThrow();
    expect(() => writeConsent(throwing, 'unset')).not.toThrow();
    expect(() => writeConsent(null, 'denied')).not.toThrow();
  });
});

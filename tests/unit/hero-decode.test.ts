import { describe, expect, it } from 'vitest';
import { DECODE_GLYPHS, decodeFrame, shouldDecode } from '../../src/lib/hero-decode';

const fixed = () => 0;

describe('decodeFrame', () => {
  it('starts fully scrambled, keeping spaces and the length', () => {
    const frame = decodeFrame('Wilson Mendes', 0, fixed);

    expect(frame.resolved).toBe('');
    expect(frame.pending).toBe(`${DECODE_GLYPHS[0]!.repeat(6)} ${DECODE_GLYPHS[0]!.repeat(6)}`);
  });

  it('resolves left to right as progress grows', () => {
    const frame = decodeFrame('Wilson Mendes', 0.5, fixed);

    expect(frame.resolved).toBe('Wilson');
    expect(frame.resolved.length + frame.pending.length).toBe('Wilson Mendes'.length);
    expect(frame.pending.startsWith(' ')).toBe(true);
  });

  it('ends on the name and clamps progress outside 0 to 1', () => {
    expect(decodeFrame('Wilson Mendes', 1, fixed)).toEqual({
      resolved: 'Wilson Mendes',
      pending: '',
    });
    expect(decodeFrame('Wilson Mendes', 7, fixed).resolved).toBe('Wilson Mendes');
    expect(decodeFrame('Wilson Mendes', -1, fixed).resolved).toBe('');
  });

  it('only draws glyphs from the code set', () => {
    const { pending } = decodeFrame('abcdef', 0, Math.random);

    for (const char of pending) expect(DECODE_GLYPHS).toContain(char);
  });

  it('handles an empty name', () => {
    expect(decodeFrame('', 0.5, fixed)).toEqual({ resolved: '', pending: '' });
  });
});

describe('shouldDecode', () => {
  const base = { reducedMotion: false, alreadyPlayed: false, isReload: false };

  it('plays on the first visit with motion allowed', () => {
    expect(shouldDecode(base)).toBe(true);
  });

  it('plays again on a reload', () => {
    expect(shouldDecode({ ...base, alreadyPlayed: true, isReload: true })).toBe(true);
  });

  it('skips a return to the home that is not a reload', () => {
    expect(shouldDecode({ ...base, alreadyPlayed: true })).toBe(false);
  });

  it('never plays with reduced motion, even on a reload', () => {
    expect(shouldDecode({ ...base, reducedMotion: true })).toBe(false);
    expect(shouldDecode({ ...base, reducedMotion: true, isReload: true })).toBe(false);
  });
});

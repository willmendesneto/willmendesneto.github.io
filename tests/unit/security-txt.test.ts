import { describe, expect, it } from 'vitest';
import { securityTxt } from '../../src/lib/security-txt';

describe('securityTxt', () => {
  const body = securityTxt(new Date('2026-12-08T10:00:00.123Z'), 'https://example.dev');

  it('has the two fields RFC 9116 requires', () => {
    expect(body).toContain('Contact: https://example.dev/contact/\n');
    expect(body).toContain('Expires: 2027-12-08T10:00:00Z\n');
  });

  it('names its canonical URL and ends with a newline', () => {
    expect(body).toContain('Canonical: https://example.dev/.well-known/security.txt\n');
    expect(body.endsWith('\n')).toBe(true);
  });
});

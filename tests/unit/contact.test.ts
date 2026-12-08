import { describe, expect, it } from 'vitest';
import { MESSAGE_MAX, formspreeUrl, validateContact } from '../../src/lib/contact';

describe('validateContact', () => {
  it('accepts a valid email and message', () => {
    expect(validateContact({ email: ' me@example.com ', message: 'Hi there' })).toEqual({});
  });

  it('asks for both fields when they are empty', () => {
    expect(validateContact({ email: '  ', message: '' })).toEqual({
      email: 'Enter your email.',
      message: 'Write a message.',
    });
  });

  it('rejects an email without a domain', () => {
    expect(validateContact({ email: 'me@', message: 'x' }).email).toMatch(/valid email/);
  });

  it('rejects a message over the limit', () => {
    expect(
      validateContact({ email: 'me@example.com', message: 'a'.repeat(MESSAGE_MAX + 1) }).message,
    ).toMatch(/under/);
  });
});

describe('formspreeUrl', () => {
  it('builds the endpoint the form posts to', () => {
    expect(formspreeUrl('xgepgvql')).toBe('https://formspree.io/f/xgepgvql');
  });
});

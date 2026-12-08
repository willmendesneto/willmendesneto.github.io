/**
 * Contact form rules (docs/features/SITE.md#contact). Shared by the browser script and the tests.
 * The browser checks `required` and `type=email` natively; this adds trimming and length limits.
 */
export interface ContactInput {
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const MESSAGE_MAX = 5000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const email = input.email.trim();
  const message = input.message.trim();
  if (!email) errors.email = 'Enter your email.';
  else if (!EMAIL.test(email)) errors.email = 'Enter a valid email, like name@example.com.';
  if (!message) errors.message = 'Write a message.';
  else if (message.length > MESSAGE_MAX)
    errors.message = `Keep the message under ${MESSAGE_MAX} characters.`;
  return errors;
}

export function formspreeUrl(formId: string): string {
  return `https://formspree.io/f/${formId}`;
}

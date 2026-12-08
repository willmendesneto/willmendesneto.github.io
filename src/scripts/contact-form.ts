// Contact form enhancement (docs/features/SITE.md#contact). Without JavaScript the form posts to
// Formspree natively. With it: validate, post with fetch, show the result in place, keep the values
// on failure. A timeout or network error counts as "not sent": the visitor can retry.
import { validateContact, type ContactErrors } from '../lib/contact';

const TIMEOUT_MS = 15_000;

function showErrors(form: HTMLFormElement, errors: ContactErrors): void {
  for (const name of ['email', 'message'] as const) {
    const field = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `[data-field="${name}"]`,
    );
    const error = form.querySelector<HTMLElement>(`[data-error="${name}"]`);
    if (!field || !error) continue;
    error.textContent = errors[name] ?? '';
    error.hidden = !errors[name];
    field.setAttribute('aria-invalid', String(Boolean(errors[name])));
  }
}

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  const status = document.querySelector<HTMLElement>('[data-contact-status]');
  if (!form || !status) return;
  form.noValidate = true;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const errors = validateContact({
      email: String(data.get('_replyto') ?? ''),
      message: String(data.get('message') ?? ''),
    });
    showErrors(form, errors);
    const first = Object.keys(errors)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }

    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    status.dataset.state = 'sending';
    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      status.dataset.state = 'sent';
      status.textContent = 'Thanks! Your message was sent. I’ll respond as quickly as possible.';
    } catch {
      status.dataset.state = 'error';
      status.textContent =
        'Your message was not sent. Check your connection and try again, or reach me on LinkedIn.';
    } finally {
      // Disabling the focused button sends focus to <body>; put it back so keyboard users stay here.
      if (button) {
        button.disabled = false;
        button.focus();
      }
    }
  });
}

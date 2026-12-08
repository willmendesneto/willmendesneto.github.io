// Consent-gated Google Analytics (contract: docs/SEO-ANALYTICS.md). Nothing from Google loads until
// the visitor accepts. gtag is set up here, in a bundled module, so no inline script is needed.
import { site } from '../config/site';
import { CONSENT_KEY, readConsent, writeConsent, type Consent } from '../lib/consent';

type Gtag = (...args: unknown[]) => void;

interface AnalyticsWindow {
  dataLayer?: unknown[];
  gtag?: Gtag;
  [disableFlag: `ga-disable-${string}`]: boolean | undefined;
}

const GTAG_SRC = `https://www.googletagmanager.com/gtag/js?id=${site.analyticsId}`;
/** Google cookies: `_ga`, `_ga_<container id>` and the `_gcl_*` ad cookies. */
const GA_COOKIE = /^_(ga|gcl)(_|$)/;

/** gtag 'js' and 'config' are queued once per page, even if the script load is retried. */
let configured = false;
/** Whether the last consent update queued on this page granted analytics storage. */
let granted = false;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** gtag.js only reads Arguments objects from the dataLayer, not arrays. */
function createGtag(win: AnalyticsWindow): Gtag {
  const dataLayer = (win.dataLayer ??= []);
  return function gtag() {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
}

function loadAnalytics(): void {
  const win = window as unknown as AnalyticsWindow;
  win[`ga-disable-${site.analyticsId}`] = false;
  const gtag = (win.gtag ??= createGtag(win));

  if (!configured) {
    // Consent mode: everything denied by default; only analytics storage is granted below.
    gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
  if (!granted) {
    granted = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
  }
  if (!configured) {
    configured = true;
    // GA4 always anonymises IPs, so there is no anonymize_ip option.
    gtag('js', new Date());
    gtag('config', site.analyticsId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  }
  if (document.querySelector(`script[src="${GTAG_SRC}"]`)) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = GTAG_SRC;
  // A blocked or failed load (ad blocker, offline) is not an error for the visitor.
  script.addEventListener('error', () => script.remove());
  document.head.append(script);
}

/** Expires every GA cookie, both host-only and set on the current host as a domain cookie. */
function removeAnalyticsCookies(): void {
  const names = document.cookie
    .split(';')
    .map((pair) => pair.split('=')[0].trim())
    .filter((name) => GA_COOKIE.test(name));
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${location.hostname}`;
  }
}

function stopAnalytics(): void {
  const win = window as unknown as AnalyticsWindow;
  if (win.gtag) {
    win.gtag('consent', 'update', { analytics_storage: 'denied' });
    granted = false;
  }
  // Official opt-out flag: stops an already loaded gtag.js from sending more hits.
  win[`ga-disable-${site.analyticsId}`] = true;
  removeAnalyticsCookies();
}

/** Wires the consent banner and the "Privacy choices" buttons. Safe when none is rendered. */
export function initAnalytics(): void {
  const banner = document.querySelector<HTMLElement>('[data-consent-banner]');
  // No banner means no analytics id yet (site.analyticsId empty): nothing to wire.
  if (!banner || !site.analyticsId) return;

  const choose = (value: Exclude<Consent, 'unset'>): void => {
    writeConsent(storage(), value);
    banner.hidden = true;
    if (value === 'granted') loadAnalytics();
    else stopAnalytics();
  };

  banner.querySelectorAll<HTMLButtonElement>('[data-consent-choice]').forEach((button) => {
    const value = button.dataset.consentChoice;
    if (value === 'granted' || value === 'denied') {
      button.addEventListener('click', () => choose(value));
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-consent-reopen]').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      writeConsent(storage(), 'unset');
      stopAnalytics();
      banner.hidden = false;
      banner.querySelector<HTMLButtonElement>('[data-consent-choice="granted"]')?.focus();
    });
  });

  // Another tab declined or cleared the choice: stop here too.
  window.addEventListener('storage', (event) => {
    if (event.key !== CONSENT_KEY && event.key !== null) return;
    if (readConsent(storage()) !== 'granted') stopAnalytics();
  });

  const consent = readConsent(storage());
  if (consent === 'granted') loadAnalytics();
  else if (consent === 'unset') banner.hidden = false;
}

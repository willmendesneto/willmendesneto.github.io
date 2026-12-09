/** Site-wide settings (docs/ARCHITECTURE.md). Every absolute URL is built on `url`. */
export const site = {
  name: 'Wilson Mendes',
  /** Custom domain since the 2026-12 revamp (docs/DOMAIN.md). github.io URLs redirect here. */
  url: 'https://willmendesneto.dev',
  description:
    'Principal Software Engineer, Google Developer Expert in Web Technologies and Microsoft MVP in Developer Technologies. Posts, talks and workshops.',
  author: 'Wilson Mendes',
  twitter: '@willmendesneto',
  github: 'https://github.com/willmendesneto',
  linkedin: 'https://www.linkedin.com/in/willmendesneto',
  innovacode: 'https://innovacode.io',
  rssTitle: 'Will Mendes Blog RSS Feed',
  /**
   * Google Analytics 4 measurement id (G-…), loaded only after consent (docs/SEO-ANALYTICS.md).
   * The blog's existing GA4 property, so the history from the old site stays in one place.
   * Empty: no banner renders and nothing loads.
   */
  analyticsId: 'G-VST5T2ELQJ' as string,
  /**
   * IndexNow key (docs/SEO-ANALYTICS.md): public by design, served as public/<key>.txt. Bing,
   * Yandex and the other IndexNow engines accept URL pings signed with it after each deploy.
   */
  indexNowKey: '581b63dc52530b0950fd741da8210611',
  /** Formspree form of the contact page (docs/features/SITE.md). */
  formspreeId: 'mjyrknrn',
} as const;

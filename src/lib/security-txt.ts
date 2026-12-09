/**
 * security.txt body (RFC 9116). Contact is the contact page; library issues go to each
 * repository's private advisory form on GitHub, as the Policy line says.
 */
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function securityTxt(builtAt: Date, siteUrl: string): string {
  const expires = new Date(builtAt.getTime() + YEAR_MS);
  expires.setUTCMilliseconds(0);
  return [
    `Contact: ${new URL('/contact/', siteUrl).href}`,
    `Expires: ${expires.toISOString().replace('.000Z', 'Z')}`,
    'Preferred-Languages: en, pt',
    `Canonical: ${new URL('/.well-known/security.txt', siteUrl).href}`,
    'Policy: https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability',
    '',
  ].join('\n');
}

/**
 * RSS helpers (docs/features/SITE.md). Feed readers resolve nothing against the site, so every
 * root-relative URL in a post's HTML becomes absolute, as the Gatsby feed did.
 */
export function absolutize(html: string, origin: string): string {
  return html
    .replace(/(href|src)="\//g, `$1="${origin}/`)
    .replace(/srcset="([^"]*)"/g, (_match, list: string) => {
      const fixed = list
        .split(',')
        .map((candidate) => candidate.trim().replace(/^\//, `${origin}/`))
        .join(', ');
      return `srcset="${fixed}"`;
    });
}

/** The note Gatsby appended to every feed item, pointing back to the post. */
export function feedFooter(url: string, host: string): string {
  return `<div style="margin-top:55px;font-style:italic;">(This is an article posted to my blog at ${host}. You can read it online by <a href="${url}">clicking here</a>.)</div>`;
}

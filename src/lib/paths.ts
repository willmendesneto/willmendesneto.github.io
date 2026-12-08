/**
 * Post paths come from `frontmatter.path` (Gatsby kept them as URLs). They are written with and
 * without a trailing slash, sometimes folded over two YAML lines. Pages are served as directories,
 * so the canonical form is `/a/b/`.
 */
export function normalizePath(path: string): string {
  const trimmed = path.trim().replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '/' : `/${trimmed}/`;
}

/** Route param for `[...path].astro`: the path without its leading and trailing slashes. */
export function routeParam(path: string): string {
  return normalizePath(path).replace(/^\/|\/$/g, '');
}

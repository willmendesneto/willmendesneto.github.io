import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Category = Post['data']['category'];

/**
 * Published means `status: active` and a `date` that has come (docs/CONTENT-PIPELINE.md, "Scheduling
 * a post"). A post dated in the future stays out of every page, feed and index until a build runs on
 * or after its date; the daily deploy in .github/workflows/deploy.yml makes that build.
 */
export function isPublished(entry: Post, now: Date = new Date()): boolean {
  return entry.data.status === 'active' && entry.data.date.getTime() <= now.getTime();
}

/** Published entries of one category, newest first (docs/features/SITE.md). */
export function activeByDate(entries: Post[], category?: Category, now: Date = new Date()): Post[] {
  return entries
    .filter((entry) => isPublished(entry, now))
    .filter((entry) => !category || entry.data.category === category)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Groups entries that are already sorted newest first by publication year. */
export function byYear(entries: Post[]): { year: number; posts: Post[] }[] {
  const groups = new Map<number, Post[]>();
  for (const entry of entries) {
    const year = entry.data.date.getUTCFullYear();
    groups.set(year, [...(groups.get(year) ?? []), entry]);
  }
  return [...groups].map(([year, posts]) => ({ year, posts }));
}

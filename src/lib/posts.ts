import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Category = Post['data']['category'];

/** Active entries of one category, newest first (docs/features/SITE.md). */
export function activeByDate(entries: Post[], category?: Category): Post[] {
  return entries
    .filter((entry) => entry.data.status === 'active')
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

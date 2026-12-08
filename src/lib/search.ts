/**
 * Post search (docs/features/SITE.md#search). Pure and small: the index is ~60 entries, so a
 * linear scan beats any library. Matching ignores case and accents; every word of the query must
 * appear in the title, description or tags. Title hits rank first, then newer posts.
 */
export interface SearchEntry {
  title: string;
  description: string;
  tags: string[];
  date: string;
  path: string;
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function terms(query: string): string[] {
  return normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export function matches(entry: SearchEntry, words: string[]): boolean {
  const haystack = normalize(`${entry.title} ${entry.description} ${entry.tags.join(' ')}`);
  return words.every((word) => haystack.includes(word));
}

export function search(entries: readonly SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const words = terms(query);
  if (words.length === 0) return [];
  const titleHit = (entry: SearchEntry) =>
    words.every((word) => normalize(entry.title).includes(word)) ? 1 : 0;
  return entries
    .filter((entry) => matches(entry, words))
    .sort((a, b) => titleHit(b) - titleHit(a) || b.date.localeCompare(a.date))
    .slice(0, limit);
}

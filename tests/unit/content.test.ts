import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import fixture from '../fixtures/urls.json';
import { normalizePath } from '../../src/lib/paths';

const root = 'content/posts';
// Same files as the collection's glob (src/content.config.ts): `_drafts/` included, status decides.
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
  file.endsWith('index.md'),
);
const entries = files.map((file) => {
  const source = readFileSync(join(root, file), 'utf8');
  const front = source.match(/^---\n([\s\S]*?)\n---/);
  return { slug: file, data: parse(front?.[1] ?? '') as Record<string, unknown> };
});
const active = entries.filter((entry) => entry.data.status === 'active');

describe('content/posts frontmatter', () => {
  it('gives every entry a title, a path and a valid date', () => {
    for (const { slug, data } of entries) {
      expect(typeof data.title, slug).toBe('string');
      expect(typeof data.path, slug).toBe('string');
      expect(Number.isNaN(new Date(String(data.date)).getTime()), slug).toBe(false);
    }
  });

  it('only uses the categories and statuses the site knows', () => {
    for (const { slug, data } of entries) {
      expect(['post', 'workshop'], slug).toContain(data.category);
      expect(['active', 'draft'], slug).toContain(data.status);
    }
  });

  it('keeps every active post at a URL the Gatsby site served', () => {
    for (const { slug, data } of active) {
      expect(fixture.paths, slug).toContain(normalizePath(String(data.path)));
    }
  });

  it('publishes an active entry even inside _drafts/, as Gatsby did', () => {
    expect(active.some(({ slug }) => slug.startsWith('_drafts/'))).toBe(true);
  });

  it('has a unique path per entry', () => {
    const paths = active.map(({ data }) => normalizePath(String(data.path)));

    expect(new Set(paths).size).toBe(paths.length);
  });
});

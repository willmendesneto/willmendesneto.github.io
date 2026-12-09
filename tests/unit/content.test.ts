import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import fixture from '../fixtures/urls.json';
import { ogImagePath } from '../../src/lib/og';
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

  // Parity runs from the Gatsby snapshot to the content: every post URL it served still belongs to
  // an active entry (tests/e2e/urls.spec.ts checks it answers). Posts written after the migration,
  // scheduled ones included, need no fixture entry.
  it('keeps every post URL the Gatsby site served on an active entry', () => {
    // An old URL may live on as a redirect_from of its renamed post.
    const activePaths = new Set(
      active.flatMap(({ data }) =>
        [data.path, ...((data.redirect_from as unknown[] | undefined) ?? [])].map((path) =>
          normalizePath(String(path)),
        ),
      ),
    );
    const gatsbyPosts = fixture.paths.filter((path) => /^\/(posts|workshops)\/[^/]+\/$/.test(path));

    expect(gatsbyPosts.length).toBeGreaterThan(50);
    expect(gatsbyPosts.filter((path) => !activePaths.has(path))).toEqual([]);
  });

  it('publishes an active entry even inside _drafts/, as Gatsby did', () => {
    expect(active.some(({ slug }) => slug.startsWith('_drafts/'))).toBe(true);
  });

  it('has a unique path per entry', () => {
    const paths = active.map(({ data }) => normalizePath(String(data.path)));

    expect(new Set(paths).size).toBe(paths.length);
  });

  it('has a social card in public/og/ for every active entry (npm run og)', () => {
    for (const { slug, data } of active) {
      const card = join('public', ogImagePath(String(data.path)));
      const folder = slug.split('/').at(-2);
      expect(
        existsSync(card),
        `${slug} has no social card: run \`npm run og -- ${folder}\` and commit ${card}`,
      ).toBe(true);
    }
  });

  it('dates a revision after the publication when `updated` is set', () => {
    for (const { slug, data } of entries.filter((entry) => entry.data.updated)) {
      expect(new Date(String(data.updated)).getTime(), slug).toBeGreaterThan(
        new Date(String(data.date)).getTime(),
      );
    }
  });
});

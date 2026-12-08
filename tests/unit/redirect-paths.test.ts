import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { redirectPaths } from '../../src/lib/redirect-paths';

const post = (root: string, slug: string, front: string) => {
  mkdirSync(join(root, slug), { recursive: true });
  writeFileSync(join(root, slug, 'index.md'), `---\n${front}\n---\n\nBody`);
};

describe('redirectPaths', () => {
  it('collects normalised redirect_from paths of active posts only', () => {
    const root = mkdtempSync(join(tmpdir(), 'posts-'));
    post(root, 'a', 'status: active\nredirect_from:\n  - /posts/old-a');
    post(root, 'b', 'status: draft\nredirect_from:\n  - /posts/old-b/');
    post(root, 'c', 'status: active');

    expect([...redirectPaths(root)]).toEqual(['/posts/old-a/']);
  });

  it('finds the two redirects the real posts declare', () => {
    expect(redirectPaths().size).toBe(2);
  });
});

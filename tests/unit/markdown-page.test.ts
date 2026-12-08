import { describe, expect, it } from 'vitest';
import type { CachedGist } from '../../src/lib/gist';
import { homeMarkdown, postBodyToMarkdown, postMarkdown } from '../../src/lib/markdown-page';

const gist: CachedGist = {
  id: 'abc123',
  user: 'u',
  files: [{ name: 'a.ts', language: 'typescript', content: 'const a = 1;' }],
};
const lookup = (id: string) => (id === 'abc123' ? gist : null);

describe('postBodyToMarkdown', () => {
  it('inlines a cached gist as a fenced block with a link to the gist', () => {
    const out = postBodyToMarkdown('Intro\n\n`gist:u/abc123`\n\nEnd', lookup);

    expect(out).toContain('```typescript title="a.ts"\nconst a = 1;\n```');
    expect(out).toContain('[View this gist on GitHub](https://gist.github.com/u/abc123)');
  });

  it('turns a gist missing from the cache into a link', () => {
    expect(postBodyToMarkdown('`gist:u/fff`', lookup)).toBe(
      '[View this gist on GitHub](https://gist.github.com/u/fff)',
    );
  });

  it('replaces local images with their alt text and keeps remote images', () => {
    const out = postBodyToMarkdown(
      '![Diagram](./a.png)\n\n![](./hero.png)\n\n![x](https://cdn.example/x.png)',
      lookup,
    );

    expect(out).toBe('_Image: Diagram_\n\n\n\n![x](https://cdn.example/x.png)');
  });

  it('drops raw script tags outside code fences and keeps them inside', () => {
    const body =
      'Tweet\n<script async src="https://platform.twitter.com/widgets.js"></script>\n```html\n<script src="app.js"></script>\n```';

    expect(postBodyToMarkdown(body, lookup)).toBe(
      'Tweet\n\n```html\n<script src="app.js"></script>\n```',
    );
  });
});

describe('postMarkdown', () => {
  it('starts with the title and the facts an agent needs to cite the post', () => {
    const out = postMarkdown({
      title: 'A post',
      description: 'What it covers',
      date: new Date('2026-11-24T09:00:00Z'),
      url: 'https://willmendesneto.dev/posts/a/',
      tags: ['ai', 'web'],
      body: 'Hello',
      lookup,
    });

    expect(out).toBe(
      [
        '# A post',
        '',
        '> What it covers',
        '',
        '- Author: Wilson Mendes',
        '- Published: 2026-11-24',
        '- URL: https://willmendesneto.dev/posts/a/',
        '- Tags: ai, web',
        '',
        'Hello',
        '',
      ].join('\n'),
    );
  });
});

describe('homeMarkdown', () => {
  it('lists the about facts, the latest posts with Markdown links and the talks', () => {
    const out = homeMarkdown({
      siteUrl: 'https://willmendesneto.dev',
      posts: [{ title: 'A post', path: '/posts/a/', date: new Date('2026-11-24T09:00:00Z') }],
    });

    expect(out).toMatch(/^# Wilson Mendes\n/);
    expect(out).toContain('Google Developer Expert (GDE) in Angular and Web technologies');
    expect(out).toContain('- 2026-11-24 [A post](https://willmendesneto.dev/posts/a/index.md)');
    expect(out).toContain('## Talks');
  });
});

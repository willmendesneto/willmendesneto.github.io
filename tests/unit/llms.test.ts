import { describe, expect, it } from 'vitest';
import { llmsTxt } from '../../src/lib/llms';

const input = {
  siteUrl: 'https://willmendesneto.dev',
  posts: [
    {
      title: 'Newest',
      path: '/posts/newest/',
      description: 'About agents',
      category: 'post' as const,
    },
    { title: 'Nodebots', path: '/workshops/nodebots/', category: 'workshop' as const },
  ],
};

describe('llmsTxt', () => {
  it('follows the llms.txt layout: H1, summary quote, then sections', () => {
    const out = llmsTxt(input);

    expect(out).toMatch(/^# Wilson Mendes\n\n> .+\n/);
  });

  it('tells agents when to use the site and how to read it', () => {
    const out = llmsTxt(input);

    expect(out).toContain('## When to use this site');
    expect(out).toContain('Accept: text/markdown');
    expect(out).toContain('index.md');
  });

  it('links every post and workshop to its Markdown version with its description', () => {
    const out = llmsTxt(input);

    expect(out).toContain(
      '- [Newest](https://willmendesneto.dev/posts/newest/index.md): About agents',
    );
    expect(out).toContain(
      '## Workshops\n\n- [Nodebots](https://willmendesneto.dev/workshops/nodebots/index.md)',
    );
  });
});

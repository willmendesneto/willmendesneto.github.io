import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Root } from 'mdast';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { languageFor, parseGistRef, toCachedGist } from '../../src/lib/gist';
import { remarkGist } from '../../src/lib/remark/gist';

function tree(value: string): Root {
  return {
    type: 'root',
    children: [{ type: 'paragraph', children: [{ type: 'inlineCode', value }] }],
  };
}

function cacheWith(id: string, files: { name: string; content: string }[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'gist-'));
  writeFileSync(join(dir, `${id}.json`), JSON.stringify({ id, user: 'u', files }));
  return dir;
}

afterEach(() => vi.restoreAllMocks());

describe('parseGistRef', () => {
  it('reads user, id and optional file', () => {
    expect(parseGistRef('gist:willmendesneto/abc123#app.js')).toEqual({
      user: 'willmendesneto',
      id: 'abc123',
      file: 'app.js',
    });
    expect(parseGistRef('gist:paulirish/5d52fb081b3570c81e3a')).toEqual({
      user: 'paulirish',
      id: '5d52fb081b3570c81e3a',
    });
  });

  it('ignores other inline code', () => {
    expect(parseGistRef('npm install')).toBeNull();
  });
});

describe('languageFor', () => {
  it('maps known extensions and falls back to text', () => {
    expect(languageFor('app.ts')).toBe('typescript');
    expect(languageFor('gistfile1.txt')).toBe('text');
  });
});

describe('toCachedGist', () => {
  it('keeps files with content, in API order', () => {
    const cached = toCachedGist(
      {
        id: 'a1',
        owner: { login: 'me' },
        files: { 'x.js': { filename: 'x.js', content: '1' }, gone: null },
      },
      'fallback',
    );

    expect(cached).toEqual({
      id: 'a1',
      user: 'me',
      files: [{ name: 'x.js', language: 'javascript', content: '1' }],
    });
  });
});

describe('remarkGist', () => {
  it('turns a cached gist into code blocks plus a link to it', () => {
    const cacheDir = cacheWith('abc123', [{ name: 'a.js', content: 'const a = 1;\n' }]);
    const root = tree('gist:willmendesneto/abc123');

    remarkGist({ cacheDir })(root);

    expect(root.children[0]).toMatchObject({
      type: 'code',
      lang: 'javascript',
      value: 'const a = 1;',
    });
    expect(root.children[1]).toMatchObject({
      type: 'paragraph',
      children: [{ type: 'link', url: 'https://gist.github.com/willmendesneto/abc123' }],
    });
  });

  it('shows only the named file', () => {
    const cacheDir = cacheWith('abc123', [
      { name: 'a.js', content: 'a' },
      { name: 'b.css', content: 'b' },
    ]);
    const root = tree('gist:willmendesneto/abc123#b.css');

    remarkGist({ cacheDir })(root);

    expect(root.children.filter((node) => node.type === 'code')).toHaveLength(1);
    expect(root.children[0]).toMatchObject({ lang: 'css', value: 'b' });
  });

  it('falls back to a link and warns when the gist is not cached', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const root = tree('gist:paulirish/5d52fb081b3570c81e3a');

    remarkGist({ cacheDir: mkdtempSync(join(tmpdir(), 'empty-')) })(root);

    expect(root.children).toHaveLength(1);
    expect(root.children[0]).toMatchObject({
      children: [{ type: 'link', url: 'https://gist.github.com/paulirish/5d52fb081b3570c81e3a' }],
    });
    expect(warn).toHaveBeenCalled();
  });

  it('leaves inline code that is not alone in its paragraph', () => {
    const root: Root = {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', value: 'see ' },
            { type: 'inlineCode', value: 'gist:u/abc' },
          ],
        },
      ],
    };

    remarkGist({ cacheDir: tmpdir() })(root);

    expect(root.children).toEqual([
      {
        type: 'paragraph',
        children: [
          { type: 'text', value: 'see ' },
          { type: 'inlineCode', value: 'gist:u/abc' },
        ],
      },
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { activeByDate, byYear, isPublished, type Post } from '../../src/lib/posts';

function entry(id: string, date: string, extra: Partial<Post['data']> = {}): Post {
  return {
    id,
    collection: 'posts',
    data: {
      title: id,
      date: new Date(date),
      path: `/posts/${id}/`,
      status: 'active',
      category: 'post',
      lang: 'en',
      tags: [],
      redirect_from: [],
      ...extra,
    },
  } as Post;
}

describe('activeByDate', () => {
  it('sorts newest first', () => {
    const result = activeByDate([entry('old', '2015-01-01'), entry('new', '2026-11-24')]);

    expect(result.map((post) => post.id)).toEqual(['new', 'old']);
  });

  it('leaves drafts out', () => {
    const result = activeByDate([
      entry('a', '2020-01-01'),
      entry('b', '2021-01-01', { status: 'draft' }),
    ]);

    expect(result.map((post) => post.id)).toEqual(['a']);
  });

  it('filters by category when one is given', () => {
    const items = [entry('p', '2020-01-01'), entry('w', '2014-12-14', { category: 'workshop' })];

    expect(activeByDate(items, 'workshop').map((post) => post.id)).toEqual(['w']);
    expect(activeByDate(items, 'post').map((post) => post.id)).toEqual(['p']);
  });
});

describe('activeByDate with a scheduled post', () => {
  const now = new Date('2026-12-09T12:00:00.000Z');

  it('leaves an active post dated after now out until its date', () => {
    const items = [
      entry('today', '2026-12-09T09:00:00.000Z'),
      entry('monday', '2026-12-14T09:00:00.000Z'),
    ];

    expect(activeByDate(items, undefined, now).map((post) => post.id)).toEqual(['today']);
    expect(
      activeByDate(items, undefined, new Date('2026-12-14T09:00:00.000Z')).map((post) => post.id),
    ).toEqual(['monday', 'today']);
  });

  it('keeps the category filter for scheduled posts', () => {
    const items = [
      entry('p', '2026-12-20T00:00:00.000Z'),
      entry('w', '2026-12-01T00:00:00.000Z', { category: 'workshop' }),
    ];

    expect(activeByDate(items, 'post', now)).toEqual([]);
    expect(activeByDate(items, 'workshop', now).map((post) => post.id)).toEqual(['w']);
  });
});

describe('isPublished', () => {
  const now = new Date('2026-12-09T12:00:00.000Z');

  it('needs status active and a date that has come', () => {
    expect(isPublished(entry('a', '2026-12-09T12:00:00.000Z'), now)).toBe(true);
    expect(isPublished(entry('b', '2026-12-09T12:00:00.001Z'), now)).toBe(false);
    expect(isPublished(entry('c', '2020-01-01', { status: 'draft' }), now)).toBe(false);
  });
});

describe('byYear', () => {
  it('groups sorted posts by their publication year, newest year first', () => {
    const groups = byYear([
      entry('a', '2026-11-24'),
      entry('b', '2026-01-02'),
      entry('c', '2025-05-05'),
    ]);

    expect(groups.map((group) => [group.year, group.posts.length])).toEqual([
      [2026, 2],
      [2025, 1],
    ]);
  });
});

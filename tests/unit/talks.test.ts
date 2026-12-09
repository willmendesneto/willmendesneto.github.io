import { describe, expect, it } from 'vitest';
import { talks, workshops } from '../../src/content/talks';

const sessions = [...talks, ...workshops];

describe('talks and workshops data', () => {
  it('has one entry per title in each list', () => {
    for (const list of [talks, workshops]) {
      const titles = list.map((session) => session.title);
      expect(new Set(titles).size).toBe(titles.length);
    }
  });

  it('links only to https URLs or pages on this site', () => {
    for (const { links } of sessions) {
      for (const link of links) {
        expect(link.url).toMatch(/^(https:\/\/|\/[a-z0-9-/]+\/$)/);
        expect(link.label.length).toBeGreaterThan(0);
      }
    }
  });

  it('shows no dates: no year in titles or event names', () => {
    for (const { title, events } of sessions) {
      for (const text of [title, ...events]) expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
    }
  });

  it('starts with the newest talk and workshop and keeps the AI decks', () => {
    expect(talks[0].title).toMatch(/^Frontend Engineering in the AI Era/);
    expect(workshops[0].title).toMatch(/^Secure AI Features in Modern Web Apps/);
    const urls = sessions.flatMap(({ links }) => links.map((link) => link.url));
    for (const id of [
      '1q0KErGhFwd_Gt4npWev3VbhVbS4k1iEA7_70ek-MltY',
      '1U-rt1_d04TIad-HCI9vgl4tUFwlVy7R0DtwXxxfa_PA',
      '1tTccXo9lHHk_dmaDnCyMl_WvGP9exD4ecO4TAaD-Drw',
      '1SnIBbImJlyjd1EvGJqsoM0G8lZR4cqg0uqrZIe0g3pU',
    ]) {
      expect(urls.some((url) => url.includes(id))).toBe(true);
    }
  });
});

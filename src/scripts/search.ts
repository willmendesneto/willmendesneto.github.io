// Search box behaviour (docs/features/SITE.md#search). Two modes, set by the page:
// - dropdown (home): fetch /search-index.json on first focus, list matches under the box.
// - list (/posts/): filter the post list already on the page; ?q= in the URL fills the box.
import { matches, search, terms, type SearchEntry } from '../lib/search';

const TIMEOUT_MS = 10_000;
let index: Promise<SearchEntry[]> | null = null;

/** Resolves to null when the index cannot be loaded; the next call tries again. */
function loadIndex(): Promise<SearchEntry[] | null> {
  index ??= fetch('/search-index.json', { signal: AbortSignal.timeout(TIMEOUT_MS) }).then(
    (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<SearchEntry[]>;
    },
  );
  return index.catch(() => {
    index = null;
    return null;
  });
}

function plural(count: number): string {
  return count === 1 ? '1 result' : `${count} results`;
}

function initDropdown(form: HTMLFormElement): void {
  const input = form.querySelector<HTMLInputElement>('[data-search-input]');
  const list = form.querySelector<HTMLUListElement>('[data-search-results]');
  const status = form.querySelector<HTMLElement>('[data-search-status]');
  const template = form.querySelector<HTMLTemplateElement>('template[data-search-item]');
  if (!input || !list || !status || !template) return;

  const render = async () => {
    const query = input.value;
    const words = terms(query);
    const entries = words.length ? await loadIndex() : [];
    if (entries === null) {
      list.replaceChildren();
      list.hidden = true;
      status.textContent = 'Search is unavailable right now. Press Enter to search all posts.';
      status.classList.remove('visually-hidden');
      return;
    }
    const results = search(entries, query);
    const total = entries.filter((entry) => matches(entry, words)).length;
    list.replaceChildren(
      ...results.map((entry) => {
        const item = template.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
        const link = item.querySelector('a')!;
        link.href = entry.path;
        item.querySelector('[data-field="date"]')!.textContent = entry.date;
        item.querySelector('[data-field="title"]')!.textContent = entry.title;
        return item;
      }),
    );
    list.hidden = results.length === 0;
    status.textContent = !words.length
      ? ''
      : total > results.length
        ? `${plural(total)}, showing ${results.length}. Press Enter to see all.`
        : total === 0
          ? 'No posts match your search.'
          : plural(total);
    status.classList.toggle('visually-hidden', !(words.length && total === 0));
  };

  input.addEventListener('focus', () => void loadIndex(), { once: true });
  input.addEventListener('input', () => void render());
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      input.value = '';
      void render();
    }
    if (event.key === 'ArrowDown') {
      list.querySelector('a')?.focus();
      event.preventDefault();
    }
  });
  list.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      input.value = '';
      void render();
      input.focus();
      return;
    }
    const links = [...list.querySelectorAll('a')];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown') links[Math.min(at + 1, links.length - 1)]?.focus();
    if (event.key === 'ArrowUp') (at <= 0 ? input : links[at - 1]).focus();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') event.preventDefault();
  });
}

function initList(form: HTMLFormElement): void {
  const input = form.querySelector<HTMLInputElement>('[data-search-input]');
  const status = form.querySelector<HTMLElement>('[data-search-status]');
  const items = [...document.querySelectorAll<HTMLElement>('[data-search-entry]')];
  const groups = [...document.querySelectorAll<HTMLElement>('[data-search-group]')];
  if (!input || !status) return;

  const entryOf = (item: HTMLElement): SearchEntry => ({
    title: item.dataset.title ?? '',
    description: item.dataset.description ?? '',
    tags: (item.dataset.tags ?? '').split(' ').filter(Boolean),
    date: '',
    path: '',
  });

  const apply = () => {
    const words = terms(input.value);
    let shown = 0;
    for (const item of items) {
      const visible = words.length === 0 || matches(entryOf(item), words);
      item.hidden = !visible;
      if (visible) shown += 1;
    }
    for (const group of groups) {
      group.hidden = !group.querySelector('[data-search-entry]:not([hidden])');
    }
    status.textContent = !words.length
      ? ''
      : shown === 0
        ? 'No posts match your search.'
        : plural(shown);
    status.classList.toggle('visually-hidden', !(words.length && shown === 0));
    const url = new URL(location.href);
    if (words.length) url.searchParams.set('q', input.value);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  };

  input.value = new URLSearchParams(location.search).get('q') ?? input.value;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
  });
  input.addEventListener('input', apply);
  apply();
}

export function initSearch(): void {
  for (const form of document.querySelectorAll<HTMLFormElement>('[data-search]')) {
    if (form.dataset.searchMode === 'list') initList(form);
    else initDropdown(form);
  }
}

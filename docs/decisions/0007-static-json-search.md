# 0007. Search posts with a static JSON index

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The home and `/posts/` need search over 62 entries. The CSP allows no `'wasm-unsafe-eval'`, and the JavaScript budget is 30 KB.

## Decision

Build `/search-index.json` (title, description, tags, date, path) at build time. `src/lib/search.ts` matches every word against those fields, ignoring case and accents, and ranks title hits first. The home fetches the index on first focus; `/posts/` filters the list already on the page. Without JavaScript the form submits to `/posts/?q=`.

## Alternatives considered

| Option                  | Why not                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| Pagefind                | Needs WebAssembly (`'wasm-unsafe-eval'`) and a larger bundle; full-text search is not needed. |
| A hosted search service | A vendor and a key for 62 entries.                                                            |

## Consequences

- The index is about 25 KB and is not loaded until the search box gets focus.
- Search does not look inside post bodies.

## Revisit when

The index passes 100 KB, or readers ask for full-text search.

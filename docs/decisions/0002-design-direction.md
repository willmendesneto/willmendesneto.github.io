# 0002. Share the Terminal Noir identity with innovacode.io

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The owner wanted the personal site and innovacode.io to read as related. Three directions were mocked up with a working theme toggle: Terminal Noir (closest to innovacode.io), Editorial, and Aurora. The home must stay the personal page with the full about-me content.

## Decision

Use Terminal Noir: the innovacode.io tokens (near-black grid, Space Grotesk, JetBrains Mono, mono `// labels`, teal accent, pill buttons), adapted with a light theme of equal standing. The header mark `<willmendesneto/>` echoes the innovacode.io wordmark.

## Alternatives considered

| Option    | Why not                                                                               |
| --------- | ------------------------------------------------------------------------------------- |
| Editorial | Large type and reading list read well, but the link to innovacode.io was weaker.      |
| Aurora    | Strong colour strips competed with post content and cost contrast in the light theme. |

## Consequences

- Both sites share tokens and patterns, but no code: each repo owns its CSS.
- The light theme needs a darker teal (`#0a7676`) to keep AA contrast.

## Revisit when

innovacode.io changes its identity, or the owner wants the personal site to stand apart.

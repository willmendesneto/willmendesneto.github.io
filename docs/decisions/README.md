<!-- docs-synced-at: 0ad81af35b0c -->

# Architecture decision records

One file per decision that changes a boundary, a dependency of note, or a convention. Numbered,
never deleted; superseded records point to their replacement. Integration choices count: a timeout
or retry value, a synchronous call that could be async, who owns a contract. Without the reason,
the next person can only accept the choice blindly or change it blindly.

| #                                       | Title                                                     | Status   | Date       |
| --------------------------------------- | --------------------------------------------------------- | -------- | ---------- |
| [0001](0001-migrate-to-astro.md)        | Migrate the site from Gatsby to Astro                     | accepted | 2026-12-08 |
| [0002](0002-design-direction.md)        | Share the Terminal Noir identity with innovacode.io       | accepted | 2026-12-08 |
| [0003](0003-analytics-after-consent.md) | Load GA4 only after consent                               | accepted | 2026-12-08 |
| [0004](0004-meta-csp.md)                | Ship the Content Security Policy as a meta tag            | accepted | 2026-12-08 |
| [0005](0005-quality-gates.md)           | Use the innovacode.io quality gates and an Actions deploy | accepted | 2026-12-08 |
| [0006](0006-custom-domain.md)           | Serve the site at willmendesneto.dev                      | accepted | 2026-12-08 |
| [0007](0007-static-json-search.md)      | Search posts with a static JSON index                     | accepted | 2026-12-08 |

Template: [0000-template.md](0000-template.md).

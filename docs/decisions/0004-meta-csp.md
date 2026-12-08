# 0004. Ship the Content Security Policy as a meta tag

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

GitHub Pages cannot send custom response headers. The site still needs a CSP to limit what injected content in old posts can do.

## Decision

Build the policy in `src/lib/csp.ts` and emit it as `<meta http-equiv="Content-Security-Policy">`, the second element of `<head>`. One inline script, the theme boot snippet, is allowed by SHA-256 hash. No inline styles: code highlighting uses Prism classes instead of Shiki inline styles. Raw `<script>` tags in posts are stripped at build time, and `http://` images are upgraded.

## Alternatives considered

| Option                  | Why not                                                       |
| ----------------------- | ------------------------------------------------------------- |
| No CSP                  | Old posts embed third-party HTML; a policy limits the damage. |
| A CDN in front of Pages | Adds a service and DNS changes for one header.                |

## Consequences

- `frame-ancestors`, `report-uri` and `sandbox` do not work in a meta CSP.
- Every new external origin is a CSP change with a test (`tests/e2e/csp.spec.ts`).

## Revisit when

The site moves to a host that can send headers.

<!-- docs-synced-at: 0ad81af35b0c -->

# Domain: willmendesneto.dev

**When to read:** before changing the site URL, DNS, the Pages settings, Search Console or GA4.

The site is served at **https://willmendesneto.dev** by GitHub Pages, deployed by
`.github/workflows/deploy.yml`. The domain is registered at the same registrar as innovacode.io.
`willmendesneto.github.io` URLs redirect to the custom domain while `public/CNAME` is set.
Decision: [decisions/0006-custom-domain.md](decisions/0006-custom-domain.md).

The URL lives in one place: `site.url` in `src/config/site.ts`. `public/CNAME` and `public/robots.txt`
must match it (`tests/unit/site.test.ts`).

## Cutover steps (owner)

`.dev` is on the HSTS preload list: browsers only open it over HTTPS. Set DNS first, so the certificate
can be issued right after the first deploy.

1. DNS at the registrar:
   - apex `A`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - apex `AAAA`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `www` `CNAME`: `willmendesneto.github.io`
2. GitHub › Settings › Pages: Source "GitHub Actions". With an Actions deploy, the custom domain is set in Settings, not by the `CNAME` file.
3. Merge the PR to `main`. The deploy publishes the new site, still served at `willmendesneto.github.io`.
   Leave the custom domain unset for a transition period (two weeks is a reasonable default). During
   it, browsers that still run the Gatsby service worker fetch the new `/sw.js` from github.io, which
   clears the old caches and unregisters it. Browsers refuse a redirected service worker script, so
   once github.io redirects, the old worker can no longer be replaced. Trade-off: during the
   transition the pages declare `https://willmendesneto.dev` as canonical while that host does not
   serve yet. Keep the period short, or skip it and accept that a few returning visitors keep the
   old cached site until their browser drops it.
4. Settings › Pages: custom domain `willmendesneto.dev`. Wait for the certificate, then tick "Enforce HTTPS". Check that `www` also gets a certificate.
5. Google Search Console: Domain property `willmendesneto.dev`, verified by the `google-site-verification` `TXT` record on the apex (done 2026-12-08), with `sitemap-index.xml` submitted ([SEO-ANALYTICS.md](SEO-ANALYTICS.md#search-console)). In the old `https://willmendesneto.github.io/` property, if one exists, run "Change of address".
6. GA4: the blog's existing property has the web stream `G-VST5T2ELQJ`, set in `site.analyticsId`. In Analytics › Admin › Data streams, set the stream URL to `https://willmendesneto.dev`. The consent banner appears from the deploy on.

## Checks after the deploy

```sh
dig +short willmendesneto.dev A
dig +short willmendesneto.dev AAAA
dig +short www.willmendesneto.dev CNAME
curl -sI https://willmendesneto.dev/ | head -1
curl -sI https://willmendesneto.github.io/posts/ngx-skeleton-loader-testing-component-harness/ | grep -i location
```

The last command must print a `location` on `https://willmendesneto.dev/...`. Also check the canonical
in the live HTML and run the Rich Results Test on one post.

## Feed readers

Feed item ids change with the domain (the Gatsby feed used `https://willmendesneto.github.io` plus the
raw path). Readers that follow the `/rss.xml` redirect may show the existing posts as new once.

## Rollback

Remove the custom domain in Settings › Pages and delete `public/CNAME`, then set `site.url` back to
`https://willmendesneto.github.io`. The github.io URLs serve again after the next deploy.

## Related documentation

- [SEO-ANALYTICS.md](SEO-ANALYTICS.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)

# SEO/GEO Audit

Audit date: 2026-06-10

References used:

- `seo-geo-claude-skills` workflow: technical SEO, on-page SEO, GEO content, and schema markup checks.
- App source: `src/index.html`, `src/seo.ts`, `src/App.tsx`, `worker/index.ts`, `build.ts`.

## Findings Addressed

1. Sitemap coverage was too narrow.
   - Before: only the homepage was listed.
   - Now: the sitemap includes the homepage plus crawlable search-intent URLs for resize, compression, WebP conversion, image conversion, HEIC to JPG, JPG to PNG, PNG to JPG, and square profile photos.

2. Search-intent coverage was not centralized.
   - Before: search phrases lived in scattered page copy and README text.
   - Now: `src/seo.ts` is the canonical source for primary search terms, intent pages, metadata, `llms.txt`, and structured data.

3. GEO/LLM context was thin.
   - Before: `llms.txt` listed only a short product summary.
   - Now: `llms.txt` includes canonical URLs, search-intent coverage, product facts, upload limits, processing/storage facts, supported formats, and FAQ answers.

4. Structured data was minimal.
   - Before: the HTML emitted only a single `SoftwareApplication` node.
   - Now: JSON-LD includes `Organization`, `WebSite`, `SoftwareApplication`, `WebPage`, `HowTo`, route breadcrumbs, and homepage `FAQPage` data.

5. Build output did not create route-specific metadata.
   - Before: all app routes depended on the same root HTML shell.
   - Now: `bun run build` generates static `index.html` files for each search-intent route with route-specific title, description, canonical URL, Open Graph URL, robots directive, and JSON-LD.

6. Standalone Bun production serving did not use generated route HTML.
   - Before: `bun run start` served the source app shell for all unmatched routes, so direct Bun production hosting would not expose route-specific canonical metadata.
   - Now: production mode serves generated `dist/` assets and search-intent HTML while development mode keeps Bun's HTML import/HMR path.

## Search Terms Added

- resize image online free
- image resizer
- compress image
- compress JPEG
- compress PNG
- convert image to WebP
- image converter
- HEIC to JPG
- JPG to PNG
- PNG to JPG
- photo size reducer
- make square profile photo

## Verification

- `bun test`: 18 passing tests with exhaustive search-intent coverage.
- `bun run typecheck`: app and Worker TypeScript checks pass.
- `bun run build`: generated all eight intent pages under `dist/`.
- `bun run cf:check`: build, tests, typecheck, Wrangler type check, and Worker dry-run deploy pass.
- Live local server checks:
  - `/robots.txt` allows crawler surfaces and disallows `/api/`.
  - `/sitemap.xml` lists all intent URLs.
  - `/llms.txt` exposes canonical URLs, search terms, facts, and FAQ content.
  - Production-mode `/heic-to-jpg/` returns route-specific title, canonical URL, Open Graph URL, keywords, and JSON-LD.
  - Production-mode static chunks return cacheable `200 OK` responses for `HEAD`.

## Remaining Uncertainty

The original prompt references an image from Google Trends, but that image is not available in the current continuation context. The implemented search-intent set reflects the app's existing task surface plus common image-tool demand terms. If the screenshot contains different exact terms, update `primarySearchTerms` and `searchIntentPages` in `src/seo.ts`.

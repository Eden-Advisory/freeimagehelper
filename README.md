# Free Image Helper

A free, no-account image utility powered by Bun locally and Cloudflare Images in the Worker deploy.

The app is a single-page upload flow for people who search plain English tasks like:

- resize image online free
- convert image to WebP
- compress JPEG or PNG
- make a square profile photo
- free image converter no account

## Run

```bash
bun install
bun run dev
```

Production mode:

```bash
bun run build
bun run start
```

In production mode, the Bun server serves generated `dist/` assets and route-specific search-intent HTML while keeping `/api/transform` on Bun.

Cloudflare predeploy check:

```bash
bun run cf:check
```

Use `PORT` and `SITE_URL` when deploying:

```bash
PORT=8080 SITE_URL=https://freeimagehelper.com bun run start
```

## What It Does

- Upload one image with drag and drop or file picker.
- Convert to WebP, JPEG, PNG, or AVIF on Cloudflare Workers. The local Bun server can also emit HEIC.
- Resize by width and height.
- Choose fit mode, quality, rotation, flip, brightness, and saturation.
- Use PNG palette and dither options for smaller PNG files.
- Download the converted image immediately.

Files are processed by the image service for the conversion response; the app does not create user accounts or intentionally store uploads.

## AdSense

The UI reserves AdSense placements without hardcoding a fake publisher ID. Set these environment variables when deploying:

```bash
ADSENSE_CLIENT=ca-pub-your-publisher-id
ADSENSE_PUBLISHER_ID=pub-your-publisher-id
ADSENSE_CONTENT_SLOT=your-content-slot-id
ADSENSE_INLINE_SLOT=your-inline-slot-id
ADSENSE_SIDEBAR_SLOT=your-sidebar-slot-id
```

The React page renders the page header and description before the first mobile ad slot, then places the mobile display unit near the top of the screen before the image tool and deeper guidance content. Desktop keeps the first display unit in the right rail. Use separate display ad units for `ADSENSE_INLINE_SLOT`, `ADSENSE_SIDEBAR_SLOT`, and `ADSENSE_CONTENT_SLOT` when possible so each placement can optimize independently.

When `ADSENSE_CLIENT` is missing, the page does not load the Google AdSense script and does not keep permanent empty ad boxes on the page. `ADSENSE_CONTENT_SLOT` enables an extra in-content placement after informational content; leave it unset until you create a separate unit for that position.
The `/ads.txt` route publishes a Google AdSense line only when `ADSENSE_CLIENT` or `ADSENSE_PUBLISHER_ID` contains a real publisher ID.

`bun run build` also generates AMP-compatible static landing pages under `/amp/` and `/amp/<search-task>/`. Those pages include route-specific publisher content before the AMP ad, then use AMP ad markup with the public production client and display slot from `src/adsense.ts`, or `ADSENSE_CLIENT` / `ADSENSE_AMP_SLOT` when those are present at build time. The main React image tool remains non-AMP so it can keep the upload and conversion experience intact.

## Domain

The product name in the app is **Free Image Helper**. The purchased primary domain and canonical URL are:

- `https://freeimagehelper.com/`

Optional defensive domains to consider later:

- `freeimagehelper.app`
- `freeimagehelper.tools`

## Search Discovery

The Bun server exposes crawler-friendly files:

- `/robots.txt`
- `/sitemap.xml`
- `/llms.txt`
- `/ads.txt`

The app also defines crawlable search-intent pages in `src/seo.ts`, and `bun run build` writes static HTML for each page under `dist/`:

- `/resize-image-online-free/`
- `/compress-image-online/`
- `/convert-image-to-webp/`
- `/image-converter-online-free/`
- `/heic-to-jpg/`
- `/jpg-to-png/`
- `/png-to-jpg/`
- `/make-square-profile-photo/`

The build also writes trust and policy pages for publisher review and user navigation:

- `/about/`
- `/privacy/`
- `/terms/`
- `/contact/`

The page copy intentionally uses direct search phrases such as "resize image online free", "convert image to WebP", "compress JPEG or PNG", "HEIC to JPG", "JPG to PNG", and "no account needed".

## Runtime Note

The local image endpoint is built around Web `Request`, `Response`, `FormData`, and `Blob` primitives, with transforms handled by `Bun.Image`. The Cloudflare Worker deploy uses the Cloudflare Images binding for `/api/transform`, because Workers do not run Bun runtime APIs like `Bun.Image`.

The frontend and API are intentionally kept small so the app can be moved behind a Worker, CDN, or Bun-hosted edge service without changing the user journey.

## Cloudflare Worker Shell

This repo includes `worker/index.ts` and `wrangler.toml` for a Worker-ready shell:

- `bun run build` writes the static app to `dist/`.
- Cloudflare assets serve the single-page app from `dist/`.
- The Worker serves `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/ads.txt`, and `/api/site-config` before static asset fallback.
- `/api/transform` runs on the same Worker through the Cloudflare Images binding.
- `www.freeimagehelper.com` redirects to `https://freeimagehelper.com/`.
- Static assets include Cloudflare `_headers` hardening generated by the build.

The Worker requires this Wrangler binding:

```toml
[images]
binding = "IMAGES"
```

This keeps the deploy on a single Worker hostname. The Images binding supports WebP, JPEG, PNG, and AVIF output in the Cloudflare path.

Recommended domain shape:

- `freeimagehelper.com` serves the Worker shell and static app.
- `www.freeimagehelper.com` redirects to `https://freeimagehelper.com/`.

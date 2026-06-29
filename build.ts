import tailwind from "bun-plugin-tailwind";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { productionAdsenseClient, productionDisplayAdSlot } from "./src/adsense";
import {
  contentGuides,
  defaultSiteUrl,
  getPageMetadata,
  getStructuredData,
  howItWorksSteps,
  normalizeSiteUrl,
  productName,
  publisherChecklist,
  publisherPages,
  searchIntentPages,
} from "./src/seo";

const outdir = path.join(process.cwd(), "dist");
await rm(outdir, { recursive: true, force: true });

const entrypoints = [...new Bun.Glob("src/**/*.html").scanSync()];

const result = await Bun.build({
  entrypoints,
  outdir,
  plugins: [tailwind],
  minify: true,
  target: "browser",
  sourcemap: Bun.env.SOURCE_MAPS === "true" ? "linked" : "none",
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});

const siteUrl = Bun.env.SITE_URL || defaultSiteUrl;
const ampAdsenseClient = Bun.env.ADSENSE_CLIENT || productionAdsenseClient;
const ampAdSlot = Bun.env.ADSENSE_AMP_SLOT || Bun.env.ADSENSE_INLINE_SLOT || productionDisplayAdSlot;

function escapeAttribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value: string) {
  return escapeAttribute(value).replaceAll(">", "&gt;");
}

function compactSentence(value: string) {
  const [firstSentence] = value.split(". ");
  if (!firstSentence) return value;
  return firstSentence.endsWith(".") ? firstSentence : `${firstSentence}.`;
}

function getAmpUrl(siteUrl: string, pathname: string) {
  const origin = new URL(normalizeSiteUrl(siteUrl)).origin;
  if (pathname === "/") return `${origin}/amp/`;
  return `${origin}/amp/${pathname.replace(/^\/+/, "")}`;
}

function replaceOrInsertMeta(html: string, selector: RegExp, tag: string) {
  if (selector.test(html)) return html.replace(selector, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function rootRelativeBundledAssetUrls(html: string) {
  return html.replace(
    /\b(href|src)="\.\/((?:chunk-[^"]+\.(?:css|js))|(?:icon-[^"]+\.svg))"/g,
    (_match, attribute: string, assetPath: string) => `${attribute}="/${assetPath}"`,
  );
}

function renderStaticFallback(pathname: string) {
  const page = searchIntentPages.find(entry => entry.path === pathname);
  const publisherPage = publisherPages.find(entry => entry.path === pathname);

  if (publisherPage) {
    return `<main class="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-slate-950">
        <article class="rounded-md border bg-white p-5">
          <p class="text-sm font-medium text-emerald-700">Site information</p>
          <h1 class="mt-1 text-3xl font-semibold leading-tight">${escapeHtml(publisherPage.title.replace(` | ${productName}`, ""))}</h1>
          <p class="mt-3 text-sm leading-6 text-slate-600">${escapeHtml(publisherPage.intro)}</p>
          ${publisherPage.updatedAt ? `<p class="mt-2 text-sm text-slate-500">Last updated: ${escapeHtml(publisherPage.updatedAt)}</p>` : ""}
          <div class="mt-6 grid gap-6">
            ${publisherPage.sections
              .map(
                section => `<section>
              <h2 class="text-xl font-semibold">${escapeHtml(section.heading)}</h2>
              <div class="mt-3 grid gap-3 text-sm leading-6 text-slate-600">
                ${section.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("\n                ")}
              </div>
              ${
                section.bullets
                  ? `<ul class="mt-4 grid gap-2 text-sm leading-6 text-slate-700">
                ${section.bullets.map(item => `<li class="rounded-md bg-slate-50 px-3 py-2">${escapeHtml(item)}</li>`).join("\n                ")}
              </ul>`
                  : ""
              }
            </section>`,
              )
              .join("\n            ")}
          </div>
        </article>
      </main>`;
  }

  const heading = page ? page.title.replace(` | ${productName}`, "") : productName;
  const summary =
    page?.summary ??
    "Resize, convert, and compress images online with no account. Prepare photos for forms, websites, email, product listings, and profile pictures.";
  const checklist = page?.steps ?? [...publisherChecklist];

  return `<main class="mx-auto grid max-w-5xl gap-4 px-4 py-6 text-slate-950">
        <header class="rounded-md border bg-white p-5">
          <p class="text-sm font-medium text-emerald-700">Free online image tool</p>
          <h1 class="mt-1 text-3xl font-semibold leading-tight">${escapeHtml(heading)}</h1>
          <p class="mt-2 text-sm leading-6 text-slate-600">${escapeHtml(summary)}</p>
          <ul class="mt-3 flex flex-wrap gap-2 text-sm leading-6 text-slate-700">
            ${checklist.map(item => `<li class="rounded-md bg-slate-50 px-3 py-2">${escapeHtml(item)}</li>`).join("\n            ")}
          </ul>
        </header>
        <details class="rounded-md border bg-white p-4">
          <summary class="cursor-pointer text-sm font-semibold text-emerald-800">Practical image guidance</summary>
          <div class="mt-4 grid gap-3 md:grid-cols-3">
            ${contentGuides
              .map(
                guide => `<article class="rounded-md bg-slate-50 p-3">
              <h3 class="text-base font-semibold">${escapeHtml(guide.title)}</h3>
              <p class="mt-2 text-sm leading-6 text-slate-600">${escapeHtml(guide.body)}</p>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </details>
        ${
          page
            ? `<details class="rounded-md border bg-white p-4">
          <summary class="cursor-pointer text-sm font-semibold text-emerald-800">Specific advice for ${escapeHtml(page.phrase)}</summary>
          <div class="mt-4 grid gap-3 md:grid-cols-2">
            ${page.guidance
              .map(
                guide => `<article class="rounded-md bg-slate-50 p-3">
              <h3 class="text-base font-semibold">${escapeHtml(guide.title)}</h3>
              <p class="mt-2 text-sm leading-6 text-slate-600">${escapeHtml(guide.body)}</p>
            </article>`,
              )
              .join("\n            ")}
          </div>
        </details>`
            : ""
        }
      </main>`;
}

function replaceStaticFallback(html: string, pathname: string) {
  return html.replace(
    /<!-- static-fallback:start -->[\s\S]*?<!-- static-fallback:end -->/s,
    `<!-- static-fallback:start -->\n      ${renderStaticFallback(pathname)}\n      <!-- static-fallback:end -->`,
  );
}

function renderSeoHtml(template: string, pathname: string) {
  const metadata = getPageMetadata(siteUrl, pathname);
  const description = escapeAttribute(metadata.description);
  const keywords = escapeAttribute(metadata.keywords);
  const title = escapeAttribute(metadata.title);
  const canonical = escapeAttribute(metadata.canonical);
  const amphtml = escapeAttribute(getAmpUrl(siteUrl, pathname));
  const structuredData = getStructuredData(siteUrl, pathname);
  const supportsAmp = pathname === "/" || searchIntentPages.some(page => page.path === pathname);

  const html = replaceStaticFallback(rootRelativeBundledAssetUrls(template), pathname)
    .replace(/<title>.*?<\/title>/s, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
      `<meta name="description" content="${description}" />`,
    )
    .replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/s, `<meta name="keywords" content="${keywords}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/s, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/s, `<meta property="og:title" content="${title}" />`)
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/s, `<meta name="twitter:title" content="${title}" />`)
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace(
      /<script\s+type="application\/ld\+json">.*?<\/script>/s,
      `<script type="application/ld+json">\n${structuredData}\n    </script>`,
    );

  const htmlWithMetadata = replaceOrInsertMeta(
    replaceOrInsertMeta(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:url" content="${canonical}" />`,
    ),
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/s,
    `<meta name="robots" content="index,follow,max-image-preview:large" />`,
  );

  if (!supportsAmp) return htmlWithMetadata.replace(/^\s*<link\s+rel="amphtml"\s+href="[^"]*"\s*\/>\n?/m, "");

  return replaceOrInsertMeta(
    htmlWithMetadata,
    /<link\s+rel="amphtml"\s+href="[^"]*"\s*\/>/s,
    `<link rel="amphtml" href="${amphtml}" />`,
  );
}

function renderAmpAd() {
  if (!ampAdsenseClient || !ampAdSlot) return "";

  return `<section class="ad">
      <p>Advertisement</p>
      <amp-ad width="100vw" height="320"
        type="adsense"
        data-ad-client="${escapeAttribute(ampAdsenseClient)}"
        data-ad-slot="${escapeAttribute(ampAdSlot)}"
        data-auto-format="rspv"
        data-full-width="">
        <div overflow=""></div>
      </amp-ad>
    </section>`;
}

function renderAmpHtml(pathname: string) {
  const metadata = getPageMetadata(siteUrl, pathname);
  const page = searchIntentPages.find(entry => entry.path === pathname);
  const title = escapeHtml(metadata.title);
  const description = escapeAttribute(metadata.description);
  const keywords = escapeAttribute(metadata.keywords);
  const canonical = escapeAttribute(metadata.canonical);
  const structuredData = getStructuredData(siteUrl, pathname);
  const heading = page ? page.title.replace(" | Free Image Helper", "") : "Free Image Helper";
  const summary =
    page?.summary ??
    "Resize, convert, and compress images online with no account. Upload one image, choose settings, and download the result.";
  const checklist = page?.steps ?? [...publisherChecklist];
  const steps = page?.steps ?? [...howItWorksSteps];

  return `<!doctype html>
<html amp lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="keywords" content="${keywords}" />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
    <script async src="https://cdn.ampproject.org/v0.js"></script>
    <script async custom-element="amp-ad" src="https://cdn.ampproject.org/v0/amp-ad-0.1.js"></script>
    <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
    <style amp-custom>
      body{margin:0;background:#f8fafc;color:#0f172a;font-family:Inter,Arial,sans-serif;line-height:1.6}
      header,main,footer{max-width:960px;margin:0 auto;padding:24px}
      header{border-bottom:1px solid #e2e8f0}
      h1{margin:8px 0 12px;font-size:34px;line-height:1.15}
      h2{margin:0 0 12px;font-size:22px}
      p{margin:0 0 14px}
      a{color:#065f46}
      .eyebrow{color:#047857;font-size:14px;font-weight:700;margin:0}
      .panel{background:#fff;border:1px solid #e2e8f0;border-radius:8px;margin:24px 0;padding:20px}
      .button{display:inline-block;background:#047857;border-radius:6px;color:#fff;font-weight:700;margin-top:16px;padding:12px 16px;text-decoration:none}
      .grid{display:grid;gap:14px}
      .list{display:grid;gap:10px;list-style:none;margin:16px 0 0;padding:0}
      .task{background:#f1f5f9;border-radius:6px;padding:14px}
      .ad{background:#fff;border:1px solid #e2e8f0;border-radius:8px;margin:24px 0;padding:12px}
      .ad p{color:#64748b;font-size:12px;font-weight:700;margin:0 0 8px}
      footer{color:#64748b;font-size:14px}
      @media (min-width:720px){.grid{grid-template-columns:repeat(3,1fr)}h1{font-size:44px}}
    </style>
    <script type="application/ld+json">
${structuredData}
    </script>
  </head>
  <body>
    <header>
      <p class="eyebrow">Free online image tool</p>
      <h1>${escapeHtml(heading)}</h1>
      <p>${escapeHtml(summary)}</p>
      <ul class="list">
        ${checklist.map(item => `<li class="task">${escapeHtml(item)}</li>`).join("\n        ")}
      </ul>
      <a class="button" href="${canonical}">Open the image tool</a>
    </header>
    <main>
      <section class="panel">
        <h2>Practical image guidance</h2>
        <div class="grid">
          ${contentGuides
            .map(guide => `<article class="task"><h3>${escapeHtml(guide.title)}</h3><p>${escapeHtml(compactSentence(guide.body))}</p></article>`)
            .join("\n          ")}
        </div>
      </section>
      ${
        page
          ? `<section class="panel">
        <h2>Specific advice for ${escapeHtml(page.phrase)}</h2>
        <div class="grid">
          ${page.guidance
            .map(guide => `<article class="task"><h3>${escapeHtml(guide.title)}</h3><p>${escapeHtml(compactSentence(guide.body))}</p></article>`)
            .join("\n          ")}
        </div>
      </section>`
          : ""
      }
      ${renderAmpAd()}
      <section class="panel">
        <h2>How it works</h2>
        <div class="grid">
          ${steps.map(step => `<p class="task">${escapeHtml(step)}</p>`).join("\n          ")}
        </div>
      </section>
      <section class="panel">
        <h2>More image tasks</h2>
        <div class="grid">
          ${searchIntentPages
            .slice(0, 6)
            .map(entry => `<a class="task" href="${escapeAttribute(entry.path)}">${escapeHtml(entry.phrase)}</a>`)
            .join("\n          ")}
        </div>
      </section>
    </main>
    <footer>
      Free Image Helper processes one image at a time and does not require an account.
    </footer>
  </body>
</html>
`;
}

await Bun.write(
  path.join(outdir, "_headers"),
  `/*
  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'
  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=()
  Referrer-Policy: strict-origin-when-cross-origin
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY

/chunk-*.css
  Cache-Control: public, max-age=31536000, immutable

/chunk-*.js
  Cache-Control: public, max-age=31536000, immutable

/*.svg
  Cache-Control: public, max-age=31536000, immutable
`,
);

for (const publicFile of new Bun.Glob("public/**/*").scanSync({ onlyFiles: true })) {
  const outputPath = path.join(outdir, path.relative("public", publicFile));
  await Bun.write(outputPath, Bun.file(publicFile));
  console.log(` ${path.relative(process.cwd(), outputPath)}  copied`);
}

const indexPath = path.join(outdir, "index.html");
const indexTemplate = await Bun.file(indexPath).text();
await Bun.write(indexPath, renderSeoHtml(indexTemplate, "/"));

const ampIndexPath = path.join(outdir, "amp", "index.html");
await mkdir(path.dirname(ampIndexPath), { recursive: true });
await Bun.write(ampIndexPath, renderAmpHtml("/"));
console.log(` ${path.relative(process.cwd(), ampIndexPath)}  generated`);

for (const page of searchIntentPages) {
  const pagePath = path.join(outdir, page.slug, "index.html");
  await mkdir(path.dirname(pagePath), { recursive: true });
  await Bun.write(pagePath, renderSeoHtml(indexTemplate, page.path));
  console.log(` ${path.relative(process.cwd(), pagePath)}  generated`);

  const ampPagePath = path.join(outdir, "amp", page.slug, "index.html");
  await mkdir(path.dirname(ampPagePath), { recursive: true });
  await Bun.write(ampPagePath, renderAmpHtml(page.path));
  console.log(` ${path.relative(process.cwd(), ampPagePath)}  generated`);
}

for (const page of publisherPages) {
  const pagePath = path.join(outdir, page.slug, "index.html");
  await mkdir(path.dirname(pagePath), { recursive: true });
  await Bun.write(pagePath, renderSeoHtml(indexTemplate, page.path));
  console.log(` ${path.relative(process.cwd(), pagePath)}  generated`);
}

for (const output of result.outputs) {
  console.log(` ${path.relative(process.cwd(), output.path)}  ${(output.size / 1024).toFixed(1)} KB`);
}

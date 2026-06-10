import tailwind from "bun-plugin-tailwind";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { defaultSiteUrl, getPageMetadata, getStructuredData, searchIntentPages } from "./src/seo";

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

function escapeAttribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function replaceOrInsertMeta(html: string, selector: RegExp, tag: string) {
  if (selector.test(html)) return html.replace(selector, tag);
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function renderSeoHtml(template: string, pathname: string) {
  const metadata = getPageMetadata(siteUrl, pathname);
  const description = escapeAttribute(metadata.description);
  const keywords = escapeAttribute(metadata.keywords);
  const title = escapeAttribute(metadata.title);
  const canonical = escapeAttribute(metadata.canonical);
  const structuredData = getStructuredData(siteUrl, pathname);

  const html = template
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

  return replaceOrInsertMeta(
    replaceOrInsertMeta(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:url" content="${canonical}" />`,
    ),
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/s,
    `<meta name="robots" content="index,follow,max-image-preview:large" />`,
  );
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

for (const page of searchIntentPages) {
  const pagePath = path.join(outdir, page.slug, "index.html");
  await mkdir(path.dirname(pagePath), { recursive: true });
  await Bun.write(pagePath, renderSeoHtml(indexTemplate, page.path));
  console.log(` ${path.relative(process.cwd(), pagePath)}  generated`);
}

for (const output of result.outputs) {
  console.log(` ${path.relative(process.cwd(), output.path)}  ${(output.size / 1024).toFixed(1)} KB`);
}

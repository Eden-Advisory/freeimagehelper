import { expect, test } from "bun:test";
import { searchIntentPages } from "./seo";

await import("../build");

test("build output contains static SEO HTML for every search-intent page", async () => {
  const indexHtml = await Bun.file("dist/index.html").text();

  expect(indexHtml).toContain('<link rel="amphtml" href="https://freeimagehelper.com/amp/" />');

  for (const page of searchIntentPages) {
    const html = await Bun.file(`dist/${page.slug}/index.html`).text();

    expect(html).toContain(`<title>${page.title}</title>`);
    expect(html).toContain(`<link rel="canonical" href="https://freeimagehelper.com${page.path}" />`);
    expect(html).toContain(`<link rel="amphtml" href="https://freeimagehelper.com/amp/${page.slug}/" />`);
    expect(html).toContain(`<meta property="og:url" content="https://freeimagehelper.com${page.path}" />`);
    expect(html).toContain(`"url": "https://freeimagehelper.com${page.path}"`);
  }
});

test("build output contains AMP ad pages for search traffic", async () => {
  const indexAmpHtml = await Bun.file("dist/amp/index.html").text();

  expect(indexAmpHtml).toContain('<html amp lang="en">');
  expect(indexAmpHtml).toContain('custom-element="amp-ad"');
  expect(indexAmpHtml).toContain('data-ad-client="ca-pub-6440987261272254"');
  expect(indexAmpHtml).toContain('data-ad-slot="5732742788"');
  expect(indexAmpHtml).toContain('<link rel="canonical" href="https://freeimagehelper.com/" />');

  for (const page of searchIntentPages) {
    const ampHtml = await Bun.file(`dist/amp/${page.slug}/index.html`).text();

    expect(ampHtml).toContain(`<title>${page.title}</title>`);
    expect(ampHtml).toContain(`<link rel="canonical" href="https://freeimagehelper.com${page.path}" />`);
    expect(ampHtml).toContain('width="100vw" height="320"');
  }
});

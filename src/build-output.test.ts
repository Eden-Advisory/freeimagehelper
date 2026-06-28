import { expect, test } from "bun:test";
import { publisherPages, searchIntentPages } from "./seo";

await import("../build");

test("build output contains static SEO HTML for every search-intent page", async () => {
  const indexHtml = await Bun.file("dist/index.html").text();

  expect(indexHtml).toContain('<link rel="amphtml" href="https://freeimagehelper.com/amp/" />');
  expect(indexHtml).toContain('href="/chunk-');
  expect(indexHtml).toContain('src="/chunk-');
  expect(indexHtml).toContain("Practical image guidance");
  expect(indexHtml).toContain("Choose the output format by destination");

  for (const page of searchIntentPages) {
    const html = await Bun.file(`dist/${page.slug}/index.html`).text();

    expect(html).toContain(`<title>${page.title}</title>`);
    expect(html).toContain(`<link rel="canonical" href="https://freeimagehelper.com${page.path}" />`);
    expect(html).toContain(`<link rel="amphtml" href="https://freeimagehelper.com/amp/${page.slug}/" />`);
    expect(html).toContain(`<meta property="og:url" content="https://freeimagehelper.com${page.path}" />`);
    expect(html).toContain(`"url": "https://freeimagehelper.com${page.path}"`);
    expect(html).toContain(page.summary);
    expect(html).toContain("Practical image guidance");
    expect(html).toContain(`Specific advice for ${page.phrase}`);
    expect(html).toContain(page.guidance[0]!.title);
    expect(html).not.toContain('href="./chunk-');
    expect(html).not.toContain('src="./chunk-');
    expect(html).not.toContain('href="./icon-');
    expect(html).toContain('href="/chunk-');
    expect(html).toContain('src="/chunk-');
    expect(html).toContain('href="/icon-');
  }

  for (const page of publisherPages) {
    const html = await Bun.file(`dist/${page.slug}/index.html`).text();

    expect(html).toContain(`<title>${page.title}</title>`);
    expect(html).toContain(`<link rel="canonical" href="https://freeimagehelper.com${page.path}" />`);
    expect(html).not.toContain('rel="amphtml"');
    expect(html).toContain(page.intro);
    expect(html).toContain(page.sections[0]!.heading);
  }
});

test("build output contains AMP ad pages for search traffic", async () => {
  const indexAmpHtml = await Bun.file("dist/amp/index.html").text();

  expect(indexAmpHtml).toContain('<html amp lang="en">');
  expect(indexAmpHtml).toContain('custom-element="amp-ad"');
  expect(indexAmpHtml).toContain('data-ad-client="ca-pub-6440987261272254"');
  expect(indexAmpHtml).toContain('data-ad-slot="5732742788"');
  expect(indexAmpHtml).toContain('<link rel="canonical" href="https://freeimagehelper.com/" />');
  expect(indexAmpHtml).toContain("Practical image guidance");
  expect(indexAmpHtml.indexOf("Resize, convert, and compress images online")).toBeLessThan(
    indexAmpHtml.indexOf("<amp-ad"),
  );

  for (const page of searchIntentPages) {
    const ampHtml = await Bun.file(`dist/amp/${page.slug}/index.html`).text();

    expect(ampHtml).toContain(`<title>${page.title}</title>`);
    expect(ampHtml).toContain(`<link rel="canonical" href="https://freeimagehelper.com${page.path}" />`);
    expect(ampHtml).toContain('width="100vw" height="320"');
    expect(ampHtml).toContain("Practical image guidance");
    expect(ampHtml).toContain(`Specific advice for ${page.phrase}`);
    expect(ampHtml.indexOf(page.steps[0] ?? "")).toBeLessThan(ampHtml.indexOf("<amp-ad"));
    expect(ampHtml.indexOf(page.guidance[0]!.title)).toBeLessThan(ampHtml.indexOf("<amp-ad"));
  }
});

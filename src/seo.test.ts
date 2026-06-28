import { expect, test } from "bun:test";
import {
  contentGuides,
  defaultSiteUrl,
  getLlmsTxt,
  getPageMetadata,
  getRobotsTxt,
  getSitemapXml,
  getStructuredData,
  normalizeSiteUrl,
  publisherPages,
  searchIntentPages,
} from "./seo";

test("normalizes the canonical product domain", () => {
  expect(normalizeSiteUrl()).toBe(`${defaultSiteUrl}/`);
  expect(normalizeSiteUrl("https://freeimagehelper.com/tools?x=1")).toBe("https://freeimagehelper.com/");
  expect(normalizeSiteUrl("not a url")).toBe(`${defaultSiteUrl}/`);
});

test("generates crawler discovery files", () => {
  const siteUrl = "https://freeimagehelper.com";
  const sitemap = getSitemapXml(siteUrl);
  const llms = getLlmsTxt(siteUrl);

  expect(getRobotsTxt(siteUrl)).toContain("Sitemap: https://freeimagehelper.com/sitemap.xml");
  expect(getRobotsTxt(siteUrl)).toContain("Disallow: /api/");
  expect(sitemap).toContain("<loc>https://freeimagehelper.com/</loc>");
  expect(llms).toContain("no account needed");
  expect(llms).toContain("conversion response");
  expect(llms).toContain("Practical Guidance");
  expect(llms).toContain(contentGuides[0]!.title);
  expect(llms).toContain("Policy and Trust Pages");
  expect(llms).toContain("Privacy: Privacy details for Free Image Helper");

  for (const page of searchIntentPages) {
    expect(sitemap).toContain(`<loc>https://freeimagehelper.com${page.path}</loc>`);
    expect(llms).toContain(`${page.phrase}: https://freeimagehelper.com${page.path}`);
    expect(llms).toContain(page.guidance[0]!.title);
  }

  for (const page of publisherPages) {
    expect(sitemap).toContain(`<loc>https://freeimagehelper.com${page.path}</loc>`);
    expect(llms).toContain(`${page.navLabel}: https://freeimagehelper.com${page.path}`);
  }
});

test("generates page metadata for every search-intent URL", () => {
  for (const page of searchIntentPages) {
    const metadata = getPageMetadata("https://freeimagehelper.com", page.path.replace(/\/$/, ""));

    expect(metadata.canonical).toBe(`https://freeimagehelper.com${page.path}`);
    expect(metadata.title).toBe(page.title);
    expect(metadata.description).toBe(page.description);
    expect(metadata.keywords).toContain(page.phrase);
    for (const keyword of page.keywords) {
      expect(metadata.keywords).toContain(keyword);
    }
  }
});

test("generates page metadata for publisher trust URLs", () => {
  for (const page of publisherPages) {
    const metadata = getPageMetadata("https://freeimagehelper.com", page.path.replace(/\/$/, ""));

    expect(metadata.canonical).toBe(`https://freeimagehelper.com${page.path}`);
    expect(metadata.title).toBe(page.title);
    expect(metadata.description).toBe(page.description);
    expect(metadata.keywords).toContain("free image helper");
  }
});

test("generates valid structured data graph", () => {
  const structuredData = JSON.parse(getStructuredData("https://freeimagehelper.com", "/"));

  expect(structuredData["@context"]).toBe("https://schema.org");
  expect(structuredData["@graph"].some((node: { "@type": string }) => node["@type"] === "SoftwareApplication")).toBe(true);
  expect(structuredData["@graph"].some((node: { "@type": string }) => node["@type"] === "FAQPage")).toBe(true);
});

test("generates route-specific structured data for every search-intent URL", () => {
  for (const page of searchIntentPages) {
    const structuredData = JSON.parse(getStructuredData("https://freeimagehelper.com", page.path));
    const graph = structuredData["@graph"] as Array<{ "@type": string; name?: string; url?: string }>;

    expect(graph.some(node => node["@type"] === "WebPage" && node.url === `https://freeimagehelper.com${page.path}`)).toBe(
      true,
    );
    expect(graph.some(node => node["@type"] === "BreadcrumbList")).toBe(true);
    expect(graph.some(node => node["@type"] === "HowTo" && node.name === page.title.replace(" | Free Image Helper", ""))).toBe(
      true,
    );
  }
});

test("generates trust-page structured data without tool-only how-to markup", () => {
  for (const page of publisherPages) {
    const structuredData = JSON.parse(getStructuredData("https://freeimagehelper.com", page.path));
    const graph = structuredData["@graph"] as Array<{ "@type": string; name?: string; url?: string }>;

    expect(graph.some(node => node["@type"] === "WebPage" && node.url === `https://freeimagehelper.com${page.path}`)).toBe(
      true,
    );
    expect(graph.some(node => node["@type"] === "BreadcrumbList")).toBe(true);
    expect(graph.some(node => node["@type"] === "HowTo")).toBe(false);
  }
});

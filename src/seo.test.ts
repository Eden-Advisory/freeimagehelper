import { expect, test } from "bun:test";
import {
  defaultSiteUrl,
  getLlmsTxt,
  getPageMetadata,
  getRobotsTxt,
  getSitemapXml,
  getStructuredData,
  normalizeSiteUrl,
} from "./seo";

test("normalizes the canonical product domain", () => {
  expect(normalizeSiteUrl()).toBe(`${defaultSiteUrl}/`);
  expect(normalizeSiteUrl("https://freeimagehelper.com/tools?x=1")).toBe("https://freeimagehelper.com/");
  expect(normalizeSiteUrl("not a url")).toBe(`${defaultSiteUrl}/`);
});

test("generates crawler discovery files", () => {
  const siteUrl = "https://freeimagehelper.com";

  expect(getRobotsTxt(siteUrl)).toContain("Sitemap: https://freeimagehelper.com/sitemap.xml");
  expect(getRobotsTxt(siteUrl)).toContain("Disallow: /api/");
  expect(getSitemapXml(siteUrl)).toContain("<loc>https://freeimagehelper.com/</loc>");
  expect(getSitemapXml(siteUrl)).toContain("<loc>https://freeimagehelper.com/convert-image-to-webp/</loc>");
  expect(getLlmsTxt(siteUrl)).toContain("no account needed");
  expect(getLlmsTxt(siteUrl)).toContain("Bun.Image");
  expect(getLlmsTxt(siteUrl)).toContain("HEIC to JPG");
});

test("generates page metadata for search-intent URLs", () => {
  const metadata = getPageMetadata("https://freeimagehelper.com", "/heic-to-jpg");

  expect(metadata.canonical).toBe("https://freeimagehelper.com/heic-to-jpg/");
  expect(metadata.title).toContain("HEIC to JPG");
  expect(metadata.keywords).toContain("iphone photo to jpg");
});

test("generates valid structured data graph", () => {
  const structuredData = JSON.parse(getStructuredData("https://freeimagehelper.com", "/"));

  expect(structuredData["@context"]).toBe("https://schema.org");
  expect(structuredData["@graph"].some((node: { "@type": string }) => node["@type"] === "SoftwareApplication")).toBe(true);
  expect(structuredData["@graph"].some((node: { "@type": string }) => node["@type"] === "FAQPage")).toBe(true);
});

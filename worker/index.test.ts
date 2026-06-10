import { expect, test } from "bun:test";
import worker from "./index";

const baseEnv = {
  BUN_IMAGE_ORIGIN: "https://images.freeimagehelper.com",
  SITE_URL: "https://freeimagehelper.com",
};

test("Worker serves robots and sitemap before asset fallback", async () => {
  const assets = {
    fetch: async () => new Response("<html>fallback</html>", { status: 200 }),
  };

  const robots = await worker.fetch(new Request("https://freeimagehelper.com/robots.txt"), {
    ...baseEnv,
    ASSETS: assets,
  });
  const sitemap = await worker.fetch(new Request("https://freeimagehelper.com/sitemap.xml"), {
    ...baseEnv,
    ASSETS: assets,
  });
  const sitemapText = await sitemap.text();

  expect(robots.headers.get("content-type")).toBe("text/plain; charset=utf-8");
  expect(await robots.text()).toContain("Sitemap: https://freeimagehelper.com/sitemap.xml");
  expect(sitemap.headers.get("content-type")).toBe("application/xml; charset=utf-8");
  expect(sitemapText).toContain("<loc>https://freeimagehelper.com/</loc>");
  expect(sitemapText).toContain("<loc>https://freeimagehelper.com/heic-to-jpg/</loc>");
});

test("Worker serves llms.txt and ads.txt", async () => {
  const llms = await worker.fetch(new Request("https://freeimagehelper.com/llms.txt"), baseEnv);
  const ads = await worker.fetch(new Request("https://freeimagehelper.com/ads.txt"), {
    ...baseEnv,
    ADSENSE_CLIENT: "ca-pub-1234567890123456",
  });

  expect(await llms.text()).toContain("no account needed");
  expect(await ads.text()).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
});

test("Worker does not publish placeholder ads.txt", async () => {
  const response = await worker.fetch(new Request("https://freeimagehelper.com/ads.txt"), {
    ...baseEnv,
    ADSENSE_CLIENT: "ca-pub-your-publisher-id",
  });

  expect(response.status).toBe(404);
});

test("Worker serves site config without the Bun image origin", async () => {
  const response = await worker.fetch(new Request("https://freeimagehelper.com/api/site-config"), {
    ...baseEnv,
    ADSENSE_CLIENT: "ca-pub-1234567890123456",
    ADSENSE_INLINE_SLOT: "123",
    ADSENSE_SIDEBAR_SLOT: "456",
  });
  const data = await response.json();

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(data).toEqual({
    adsenseClient: "ca-pub-1234567890123456",
    adSlots: {
      inline: "123",
      sidebar: "456",
    },
    siteUrl: "https://freeimagehelper.com/",
  });
});

test("Worker redirects www to apex", async () => {
  const response = await worker.fetch(new Request("https://www.freeimagehelper.com/tools?x=1"), baseEnv);

  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toBe("https://freeimagehelper.com/tools?x=1");
});

test("Worker rejects unsupported or oversized API requests before proxying", async () => {
  const wrongMethod = await worker.fetch(new Request("https://freeimagehelper.com/api/transform"), baseEnv);
  const oversized = await worker.fetch(
    new Request("https://freeimagehelper.com/api/transform", {
      body: "x",
      headers: {
        "Content-Length": String(27 * 1024 * 1024),
      },
      method: "POST",
    }),
    baseEnv,
  );
  const unknown = await worker.fetch(new Request("https://freeimagehelper.com/api/missing"), baseEnv);

  expect(wrongMethod.status).toBe(405);
  expect(oversized.status).toBe(413);
  expect(unknown.status).toBe(404);
});

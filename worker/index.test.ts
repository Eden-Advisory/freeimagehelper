import { expect, test } from "bun:test";
import { searchIntentPages } from "../src/seo";
import worker from "./index";

const baseEnv = {
  SITE_URL: "https://freeimagehelper.com",
};
const onePixelPng = Uint8Array.fromBase64(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
);

function createImagesBinding(calls: unknown[] = []) {
  const transformer = {
    draw: () => transformer,
    output: async (options: ImageOutputOptions) => {
      calls.push({ output: options });
      return {
        contentType: () => options.format,
        image: () => new Blob(["converted"]).stream(),
        response: () => new Response("converted", { headers: { "Content-Type": options.format } }),
      };
    },
    transform: (transform: ImageTransform) => {
      calls.push({ transform });
      return transformer;
    },
  };

  return {
    hosted: {},
    info: async () => ({
      fileSize: onePixelPng.byteLength,
      format: "image/png",
      height: 1,
      width: 1,
    }),
    input: () => transformer,
  } as unknown as ImagesBinding;
}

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
  for (const page of searchIntentPages) {
    expect(sitemapText).toContain(`<loc>https://freeimagehelper.com${page.path}</loc>`);
  }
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
    ADSENSE_CONTENT_SLOT: "789",
    ADSENSE_INLINE_SLOT: "123",
    ADSENSE_SIDEBAR_SLOT: "456",
  });
  const data = await response.json();

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(data).toEqual({
    adsenseClient: "ca-pub-1234567890123456",
    adSlots: {
      content: "789",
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

test("Worker rejects unsupported or oversized API requests before transforming", async () => {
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

test("Worker transforms images with the Cloudflare Images binding", async () => {
  const calls: unknown[] = [];
  const form = new FormData();
  form.set("image", new File([onePixelPng], "sample.png", { type: "image/png" }));
  form.set("format", "webp");
  form.set("width", "16");
  form.set("height", "");
  form.set("fit", "inside");
  form.set("withoutEnlargement", "false");
  form.set("quality", "80");

  const response = await worker.fetch(
    new Request("https://freeimagehelper.com/api/transform", {
      body: form,
      method: "POST",
    }),
    {
      ...baseEnv,
      IMAGES: createImagesBinding(calls),
    },
  );

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/webp");
  expect(response.headers.get("x-output-filename")).toBe("sample-free-image-helper.webp");
  expect(response.headers.get("x-output-format")).toBe("webp");
  expect(calls).toContainEqual({ transform: { fit: "contain", width: 16 } });
  expect(calls).toContainEqual({ output: { format: "image/webp", quality: 80 } });
  expect(await response.text()).toBe("converted");
});

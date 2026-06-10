import { serve } from "bun";
import { getAdsTxt } from "./adsense";
import index from "./index.html";
import { transformImage } from "./image-service";
import { isSupportedLanguage } from "./locales";
import { getLlmsTxt, getRobotsTxt, getSearchIntentPage, getSitemapXml, normalizeSiteUrl } from "./seo";

const siteUrl = normalizeSiteUrl(Bun.env.SITE_URL);
const isProduction = Bun.env.NODE_ENV === "production";

const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

function getExtension(pathname: string) {
  const fileName = pathname.split("/").pop() ?? "";
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : "";
}

function getCacheControl(pathname: string) {
  if (/^\/chunk-[^/]+\.(css|js)$/.test(pathname) || /^\/icon-[^/]+\.svg$/.test(pathname)) {
    return "public, max-age=31536000, immutable";
  }

  if (pathname.startsWith("/locales/")) {
    return "public, max-age=3600";
  }

  return "public, max-age=300";
}

function sanitizeAssetPath(pathname: string) {
  try {
    const decoded = decodeURIComponent(pathname);
    if (decoded.includes("..") || decoded.includes("\\")) return undefined;
    return decoded.replace(/^\/+/, "");
  } catch {
    return undefined;
  }
}

async function fileResponse(pathname: string) {
  const assetPath = sanitizeAssetPath(pathname);
  if (!assetPath) return undefined;

  const file = Bun.file(`dist/${assetPath}`);
  if (!(await file.exists())) return undefined;

  const headers = new Headers({
    "Cache-Control": getCacheControl(pathname),
    "Content-Type": contentTypes[getExtension(pathname)] ?? "application/octet-stream",
  });

  return new Response(file, { headers });
}

async function getProductionAppShell(request: Request) {
  const url = new URL(request.url);

  if (url.pathname !== "/") {
    const directAsset = await fileResponse(url.pathname);
    if (directAsset) return directAsset;
  }

  const routeHtml = await fileResponse(`${url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`}index.html`);
  if (routeHtml) return routeHtml;

  const intentPage = getSearchIntentPage(url.pathname);
  if (intentPage) {
    const intentHtml = await fileResponse(`${intentPage.path}index.html`);
    if (intentHtml) return intentHtml;
  }

  const indexHtml = await fileResponse("/index.html");
  if (indexHtml) return indexHtml;

  return new Response("Run `bun run build` before starting the production server.\n", {
    status: 503,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

async function getLocaleFile(locale: string) {
  if (!isSupportedLanguage(locale)) {
    return new Response("Not found.\n", { status: 404 });
  }

  const file = Bun.file(new URL(`../public/locales/${locale}/translation.json`, import.meta.url));
  if (!(await file.exists())) {
    return new Response("Not found.\n", { status: 404 });
  }

  return new Response(file, {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

const server = serve({
  port: Number(Bun.env.PORT ?? 3000),

  routes: {
    "/api/transform": {
      POST: transformImage,
    },

    "/api/site-config": {
      GET() {
        return Response.json({
          adsenseClient: Bun.env.ADSENSE_CLIENT ?? "",
          adSlots: {
            content: Bun.env.ADSENSE_CONTENT_SLOT ?? "",
            inline: Bun.env.ADSENSE_INLINE_SLOT ?? "",
            sidebar: Bun.env.ADSENSE_SIDEBAR_SLOT ?? "",
          },
          siteUrl,
        });
      },
    },

    "/locales/en/translation.json": {
      GET() {
        return getLocaleFile("en");
      },
    },

    "/locales/es/translation.json": {
      GET() {
        return getLocaleFile("es");
      },
    },

    "/locales/fr/translation.json": {
      GET() {
        return getLocaleFile("fr");
      },
    },

    "/locales/de/translation.json": {
      GET() {
        return getLocaleFile("de");
      },
    },

    "/locales/zh/translation.json": {
      GET() {
        return getLocaleFile("zh");
      },
    },

    "/locales/hi/translation.json": {
      GET() {
        return getLocaleFile("hi");
      },
    },

    "/locales/ko/translation.json": {
      GET() {
        return getLocaleFile("ko");
      },
    },

    "/locales/ja/translation.json": {
      GET() {
        return getLocaleFile("ja");
      },
    },

    "/robots.txt": {
      GET() {
        return new Response(getRobotsTxt(siteUrl), {
          headers: {
            "Cache-Control": "public, max-age=3600",
            "Content-Type": "text/plain; charset=utf-8",
          },
        });
      },
    },

    "/sitemap.xml": {
      GET() {
        return new Response(getSitemapXml(siteUrl), {
          headers: {
            "Cache-Control": "public, max-age=3600",
            "Content-Type": "application/xml; charset=utf-8",
          },
        });
      },
    },

    "/llms.txt": {
      GET() {
        return new Response(getLlmsTxt(siteUrl), {
          headers: {
            "Cache-Control": "public, max-age=3600",
            "Content-Type": "text/plain; charset=utf-8",
          },
        });
      },
    },

    "/ads.txt": {
      GET() {
        const adsTxt = getAdsTxt({
          adsenseClient: Bun.env.ADSENSE_CLIENT,
          publisherId: Bun.env.ADSENSE_PUBLISHER_ID,
        });

        if (!adsTxt) {
          return new Response("Configure ADSENSE_CLIENT or ADSENSE_PUBLISHER_ID to publish ads.txt.\n", {
            status: 404,
            headers: {
              "Cache-Control": "no-store",
              "Content-Type": "text/plain; charset=utf-8",
            },
          });
        }

        return new Response(adsTxt, {
          headers: {
            "Cache-Control": "public, max-age=3600",
            "Content-Type": "text/plain; charset=utf-8",
          },
        });
      },
    },

    ...(isProduction
      ? {
          "/*": {
            GET: getProductionAppShell,
            HEAD: getProductionAppShell,
          },
        }
      : {
          "/*": index,
        }),
  },

  development: Bun.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Server running at ${server.url}`);

import { getAdsTxt } from "../src/adsense";
import { getLlmsTxt, getRobotsTxt, getSitemapXml, normalizeSiteUrl } from "../src/seo";

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const MAX_PROXY_BODY_BYTES = MAX_UPLOAD_BYTES + 1024 * 1024;
const SECURITY_HEADERS = {
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
} as const;

type RuntimeEnv = Omit<Env, "ADSENSE_CLIENT" | "ASSETS"> & {
  ADSENSE_CLIENT?: string;
  ADSENSE_INLINE_SLOT?: string;
  ADSENSE_PUBLISHER_ID?: string;
  ADSENSE_SIDEBAR_SLOT?: string;
  ASSETS?: Pick<Env["ASSETS"], "fetch">;
};

function applySecurityHeaders(response: Response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }

  return new Response(response.body, {
    headers,
    status: response.status,
    statusText: response.statusText,
  });
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return applySecurityHeaders(Response.json(body, init));
}

function textResponse(body: string, init?: ResponseInit) {
  return applySecurityHeaders(new Response(body, init));
}

function permanentRedirect(request: Request, hostname: string) {
  const url = new URL(request.url);
  url.hostname = hostname;

  return textResponse("", {
    status: 308,
    headers: {
      "Cache-Control": "public, max-age=3600",
      Location: url.toString(),
    },
  });
}

function parseContentLength(request: Request) {
  const rawLength = request.headers.get("Content-Length");
  if (!rawLength) return undefined;

  const length = Number(rawLength);
  return Number.isFinite(length) && length >= 0 ? length : undefined;
}

function getApiOrigin(origin: string) {
  try {
    const targetUrl = new URL(origin);
    if (targetUrl.protocol !== "https:") return undefined;
    return targetUrl;
  } catch {
    return undefined;
  }
}

function withApiOrigin(request: Request, origin: string) {
  const sourceUrl = new URL(request.url);
  const targetUrl = new URL(origin);
  targetUrl.pathname = sourceUrl.pathname;
  targetUrl.search = sourceUrl.search;

  return new Request(targetUrl, request);
}

export default {
  async fetch(request: Request, env: RuntimeEnv): Promise<Response> {
    const url = new URL(request.url);
    const siteUrl = normalizeSiteUrl(env.SITE_URL || url.origin);

    if (url.hostname === "www.freeimagehelper.com") {
      return permanentRedirect(request, "freeimagehelper.com");
    }

    if (url.pathname === "/robots.txt") {
      return textResponse(getRobotsTxt(siteUrl), {
        headers: {
          "Cache-Control": "public, max-age=3600",
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    }

    if (url.pathname === "/sitemap.xml") {
      return textResponse(getSitemapXml(siteUrl), {
        headers: {
          "Cache-Control": "public, max-age=3600",
          "Content-Type": "application/xml; charset=utf-8",
        },
      });
    }

    if (url.pathname === "/llms.txt") {
      return textResponse(getLlmsTxt(siteUrl), {
        headers: {
          "Cache-Control": "public, max-age=3600",
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    }

    if (url.pathname === "/ads.txt") {
      const adsTxt = getAdsTxt({
        adsenseClient: env.ADSENSE_CLIENT,
        publisherId: env.ADSENSE_PUBLISHER_ID,
      });

      if (!adsTxt) {
        return textResponse("Configure ADSENSE_CLIENT or ADSENSE_PUBLISHER_ID to publish ads.txt.\n", {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
            "Content-Type": "text/plain; charset=utf-8",
          },
        });
      }

      return textResponse(adsTxt, {
        headers: {
          "Cache-Control": "public, max-age=3600",
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    }

    if (url.pathname === "/api/site-config") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return jsonResponse({ error: "Method not allowed." }, { status: 405, headers: { Allow: "GET, HEAD" } });
      }

      return jsonResponse(
        {
          adsenseClient: env.ADSENSE_CLIENT ?? "",
          adSlots: {
            inline: env.ADSENSE_INLINE_SLOT ?? "",
            sidebar: env.ADSENSE_SIDEBAR_SLOT ?? "",
          },
          siteUrl,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    if (url.pathname === "/api/transform") {
      if (request.method !== "POST") {
        return jsonResponse({ error: "Method not allowed." }, { status: 405, headers: { Allow: "POST" } });
      }

      const contentLength = parseContentLength(request);
      if (contentLength && contentLength > MAX_PROXY_BODY_BYTES) {
        return jsonResponse({ error: "Images must be 25 MB or smaller." }, { status: 413 });
      }

      if (!env.BUN_IMAGE_ORIGIN) {
        return jsonResponse(
          { error: "BUN_IMAGE_ORIGIN is required so the Worker can proxy image transforms to Bun." },
          { status: 503 },
        );
      }

      const apiOrigin = getApiOrigin(env.BUN_IMAGE_ORIGIN);
      if (!apiOrigin) {
        return jsonResponse({ error: "BUN_IMAGE_ORIGIN must be a valid https origin." }, { status: 503 });
      }

      try {
        return applySecurityHeaders(await fetch(withApiOrigin(request, apiOrigin.toString())));
      } catch (error) {
        console.error(
          JSON.stringify({
            error: error instanceof Error ? error.message : String(error),
            message: "image origin request failed",
            path: url.pathname,
          }),
        );
        return jsonResponse({ error: "The image service is temporarily unavailable." }, { status: 502 });
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return jsonResponse({ error: "Not found." }, { status: 404 });
    }

    if (env.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) return applySecurityHeaders(assetResponse);

      const indexUrl = new URL(request.url);
      indexUrl.pathname = "/";
      return applySecurityHeaders(await env.ASSETS.fetch(new Request(indexUrl, request)));
    }

    return textResponse("Static assets are not bound. Run this Worker with Cloudflare assets enabled.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  },
} satisfies ExportedHandler<RuntimeEnv>;

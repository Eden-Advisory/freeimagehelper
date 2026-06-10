export const productName = "Free Image Helper";
export const defaultSiteUrl = "https://freeimagehelper.com";

export const primarySearchTerms = [
  "resize image online free",
  "image resizer",
  "compress image",
  "compress JPEG",
  "compress PNG",
  "convert image to WebP",
  "image converter",
  "HEIC to JPG",
  "JPG to PNG",
  "PNG to JPG",
  "photo size reducer",
  "make square profile photo",
] as const;

export interface SearchIntentPage {
  slug: string;
  path: string;
  phrase: string;
  title: string;
  description: string;
  keywords: string[];
  summary: string;
  steps: string[];
}

export const searchIntentPages: SearchIntentPage[] = [
  {
    slug: "resize-image-online-free",
    path: "/resize-image-online-free/",
    phrase: "resize image online free",
    title: "Resize Image Online Free | Free Image Helper",
    description:
      "Resize an image online for free with no account. Set width, height, fit mode, and quality, then download a WebP, JPG, PNG, AVIF, or HEIC file.",
    keywords: ["resize image", "image resizer", "photo resizer", "reduce image size"],
    summary:
      "Use the free image resizer to change width or height, keep the aspect ratio, and avoid enlarging small originals.",
    steps: ["Upload one image.", "Set a width, height, or square crop preset.", "Download the resized image."],
  },
  {
    slug: "compress-image-online",
    path: "/compress-image-online/",
    phrase: "compress image online",
    title: "Compress Image Online Free | Free Image Helper",
    description:
      "Compress images online for free. Reduce JPEG, PNG, WebP, AVIF, or HEIC file size in the browser flow without creating an account.",
    keywords: ["compress image", "compress JPEG", "compress PNG", "reduce image size"],
    summary:
      "Choose quality, PNG palette settings, or WebP export to make smaller image files for websites, forms, and email.",
    steps: ["Upload an image up to 25 MB.", "Choose WebP, JPEG, PNG, AVIF, or HEIC output.", "Adjust quality and download the compressed file."],
  },
  {
    slug: "convert-image-to-webp",
    path: "/convert-image-to-webp/",
    phrase: "convert image to WebP",
    title: "Convert Image to WebP Free | Free Image Helper",
    description:
      "Convert an image to WebP online for free. Export WebP from JPEG, PNG, HEIC, AVIF, GIF, BMP, TIFF, and other readable image uploads.",
    keywords: ["convert image to webp", "webp converter", "png to webp", "jpg to webp"],
    summary:
      "WebP is a practical default for smaller website images, product photos, profile pictures, and content uploads.",
    steps: ["Upload your source image.", "Keep WebP selected or choose lossless WebP.", "Download the converted WebP image."],
  },
  {
    slug: "image-converter-online-free",
    path: "/image-converter-online-free/",
    phrase: "image converter online free",
    title: "Image Converter Online Free | Free Image Helper",
    description:
      "Convert images online for free with no sign-up. Create WebP, JPG, PNG, AVIF, or HEIC files from common image uploads.",
    keywords: ["image converter", "free image converter", "convert image", "online image converter"],
    summary:
      "Convert one upload into a web-ready image format while keeping resize, crop, rotate, brightness, and saturation controls in the same flow.",
    steps: ["Upload one image.", "Pick the output format.", "Apply optional resize or quality settings and download."],
  },
  {
    slug: "heic-to-jpg",
    path: "/heic-to-jpg/",
    phrase: "HEIC to JPG",
    title: "HEIC to JPG Converter Free | Free Image Helper",
    description:
      "Convert HEIC images to JPG online for free when the server supports HEIC decoding. No account required and no stored uploads.",
    keywords: ["heic to jpg", "heic converter", "convert heic to jpg", "iphone photo to jpg"],
    summary:
      "Turn HEIC photos into broadly compatible JPG files for forms, websites, email attachments, and profile uploads.",
    steps: ["Upload a HEIC image.", "Choose JPEG output.", "Download the JPG file."],
  },
  {
    slug: "jpg-to-png",
    path: "/jpg-to-png/",
    phrase: "JPG to PNG",
    title: "JPG to PNG Converter Free | Free Image Helper",
    description:
      "Convert JPG to PNG online for free. Upload a JPEG image, choose PNG output, and download without creating an account.",
    keywords: ["jpg to png", "jpeg to png", "convert jpg to png", "image to png"],
    summary:
      "Create PNG files from JPG uploads when you need PNG output for design tools, forms, or image editing workflows.",
    steps: ["Upload a JPG or JPEG file.", "Choose PNG output.", "Download the PNG image."],
  },
  {
    slug: "png-to-jpg",
    path: "/png-to-jpg/",
    phrase: "PNG to JPG",
    title: "PNG to JPG Converter Free | Free Image Helper",
    description:
      "Convert PNG to JPG online for free. Upload a PNG image, choose JPEG output, adjust quality, and download the result.",
    keywords: ["png to jpg", "png to jpeg", "convert png to jpg", "image to jpg"],
    summary:
      "Use JPEG output when a site or form needs a JPG file or when a smaller photo-style image is more useful than PNG.",
    steps: ["Upload a PNG file.", "Choose JPEG output and quality.", "Download the JPG image."],
  },
  {
    slug: "make-square-profile-photo",
    path: "/make-square-profile-photo/",
    phrase: "make square profile photo",
    title: "Make a Square Profile Photo Free | Free Image Helper",
    description:
      "Make a square profile photo online for free. Crop and resize one image to a 512 by 512 avatar-style JPG without signing up.",
    keywords: ["make square image", "profile photo resizer", "avatar image resizer", "square profile picture"],
    summary:
      "Use the avatar preset to create a square profile image for social accounts, team directories, forms, and profiles.",
    steps: ["Upload a portrait or photo.", "Choose the avatar preset.", "Download the square profile photo."],
  },
];

export const faqItems = [
  {
    question: "Is Free Image Helper free?",
    answer: "Yes. The tool is free to use and does not require an account.",
  },
  {
    question: "Are uploaded images stored?",
    answer: "No. Images are processed in memory by the Bun image service and are not stored by the app.",
  },
  {
    question: "Which image formats can I create?",
    answer: "You can export WebP, JPEG, PNG, AVIF, or HEIC when the running server supports the selected format.",
  },
  {
    question: "What upload size is supported?",
    answer: "The app accepts one image at a time up to 25 MB.",
  },
] as const;

export const howItWorksSteps = [
  "Upload one image with drag and drop or the file picker.",
  "Choose a format, size, quality, and optional crop or rotation settings.",
  "Download the converted image after the in-memory pipeline finishes.",
] as const;

export function normalizeSiteUrl(value?: string) {
  const candidate = value?.trim() || defaultSiteUrl;

  try {
    const url = new URL(candidate);
    return `${url.origin}/`;
  } catch {
    return `${defaultSiteUrl}/`;
  }
}

function normalizePath(pathname = "/") {
  if (!pathname || pathname === "/") return "/";
  const pathOnly = pathname.split("?")[0]?.split("#")[0] || "/";
  return pathOnly.endsWith("/") ? pathOnly : `${pathOnly}/`;
}

export function getSearchIntentPage(pathname: string) {
  const normalizedPath = normalizePath(pathname);
  return searchIntentPages.find(page => page.path === normalizedPath);
}

export function getCanonicalUrl(siteUrl: string, pathname = "/") {
  const origin = normalizeSiteUrl(siteUrl);
  const path = normalizePath(pathname);
  return path === "/" ? origin : `${origin}${path.replace(/^\//, "")}`;
}

export function getPageMetadata(siteUrl: string, pathname = "/") {
  const page = getSearchIntentPage(pathname);
  const canonical = getCanonicalUrl(siteUrl, page?.path ?? "/");

  if (page) {
    return {
      canonical,
      description: page.description,
      keywords: [page.phrase, ...page.keywords, "free image helper", "no account image converter"].join(", "),
      title: page.title,
    };
  }

  return {
    canonical,
    description:
      "Free Image Helper resizes, converts, and compresses images online with no account needed. Convert images to WebP, JPG, PNG, AVIF, or HEIC.",
    keywords: ["free image helper", ...primarySearchTerms, "no account image converter"].join(", "),
    title: "Free Image Helper - Resize, Convert, Compress Images",
  };
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function getRobotsTxt(siteUrl: string) {
  const origin = normalizeSiteUrl(siteUrl);

  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /llms.txt",
    "Allow: /sitemap.xml",
    "Allow: /ads.txt",
    "Disallow: /api/",
    "",
    `Sitemap: ${origin}sitemap.xml`,
    "",
  ].join("\n");
}

export function getSitemapXml(siteUrl: string) {
  const entries = [
    { path: "/", priority: "1.0" },
    ...searchIntentPages.map(page => ({ path: page.path, priority: "0.8" })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    entry => `  <url>
    <loc>${escapeXml(getCanonicalUrl(siteUrl, entry.path))}</loc>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

export function getStructuredData(siteUrl: string, pathname = "/") {
  const origin = normalizeSiteUrl(siteUrl);
  const metadata = getPageMetadata(siteUrl, pathname);
  const page = getSearchIntentPage(pathname);
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${origin}#organization`,
      name: productName,
      url: origin,
      logo: `${origin}icon.svg`,
    },
    {
      "@type": "WebSite",
      "@id": `${origin}#website`,
      name: productName,
      url: origin,
      publisher: { "@id": `${origin}#organization` },
      inLanguage: "en-US",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${origin}#software`,
      name: productName,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      url: origin,
      description:
        "A free, no-account image utility for resizing, converting, and compressing images online.",
      featureList: [
        "Resize images by width or height",
        "Convert images to WebP, JPEG, PNG, AVIF, or HEIC",
        "Compress JPEG, PNG, and WebP output",
        "Create square profile photos",
      ],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "WebPage",
      "@id": `${metadata.canonical}#webpage`,
      url: metadata.canonical,
      name: metadata.title,
      description: metadata.description,
      isPartOf: { "@id": `${origin}#website` },
      about: { "@id": `${origin}#software` },
      inLanguage: "en-US",
    },
  ];

  if (page) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${metadata.canonical}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: productName,
          item: origin,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: page.phrase,
          item: metadata.canonical,
        },
      ],
    });
  }

  graph.push({
    "@type": "HowTo",
    "@id": `${metadata.canonical}#howto`,
    name: page ? page.title.replace(` | ${productName}`, "") : "Resize, convert, or compress an image",
    description: page?.summary ?? "Upload one image, choose output settings, and download the converted result.",
    step: (page?.steps ?? howItWorksSteps).map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text: step,
    })),
  });

  if (!page) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${origin}#faq`,
      mainEntity: faqItems.map(item => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": graph,
    },
    null,
    2,
  );
}

export function getLlmsTxt(siteUrl: string) {
  const origin = normalizeSiteUrl(siteUrl);

  return [
    `# ${productName}`,
    "",
    "> A free, no-account image utility for resizing, converting, and compressing images online.",
    "",
    "## Canonical URLs",
    "",
    `- Home: ${origin}`,
    ...searchIntentPages.map(page => `- ${page.phrase}: ${getCanonicalUrl(origin, page.path)}`),
    "",
    "## Search Intent Coverage",
    "",
    ...primarySearchTerms.map(term => `- ${term}`),
    "",
    "## Product Facts",
    "",
    "- Pricing: free to use.",
    "- Account: no account needed.",
    "- Processing: uploads are handled in memory by Bun.Image and are not stored by the app.",
    "- Upload limit: one image at a time, up to 25 MB.",
    "- Export formats: WebP, JPEG, PNG, AVIF, and HEIC when the running server supports the selected format.",
    "- Common upload formats: JPEG, PNG, WebP, HEIC, AVIF, GIF, BMP, and TIFF.",
    "- Revenue model: AdSense placements may appear without blocking the tool.",
    "",
    "## FAQ",
    "",
    ...faqItems.flatMap(item => [`- Q: ${item.question}`, `  A: ${item.answer}`]),
    "",
  ].join("\n");
}

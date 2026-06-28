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
  guidance: Array<{
    title: string;
    body: string;
  }>;
}

export interface PublisherPageSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface PublisherPage {
  slug: string;
  path: string;
  navLabel: string;
  title: string;
  description: string;
  intro: string;
  updatedAt?: string;
  sections: PublisherPageSection[];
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
    guidance: [
      {
        title: "Start with the destination size",
        body:
          "For many website layouts, a width between 1200 and 1600 pixels is enough for a sharp image without uploading unnecessary file weight. For avatars or profile forms, use an exact square size such as 512 by 512.",
      },
      {
        title: "Avoid enlarging small originals",
        body:
          "Keeping enlargement disabled prevents a small source image from being stretched into a soft result. If a destination requires a larger file, start from a higher-resolution original instead of forcing pixels that are not there.",
      },
    ],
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
    guidance: [
      {
        title: "Use quality as a practical control",
        body:
          "Photo-heavy images often compress well around 75 to 85 quality, while screenshots, small text, and logos may need PNG or lossless WebP to stay readable. Preview the result before replacing an original image.",
      },
      {
        title: "Match compression to the upload limit",
        body:
          "If a form or email service has a strict file-size limit, reduce dimensions first and then lower quality gradually. Large dimensions usually add more weight than a few quality points.",
      },
    ],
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
    guidance: [
      {
        title: "Use WebP for modern web delivery",
        body:
          "WebP is a good default for site images because it usually produces smaller files than JPEG or PNG at similar visible quality. It is especially useful for product photos, blog images, thumbnails, and landing-page assets.",
      },
      {
        title: "Check compatibility before replacing originals",
        body:
          "Most current browsers support WebP, but older workflows, print systems, or upload portals may still ask for JPEG or PNG. Keep the original file if the destination does not explicitly accept WebP.",
      },
    ],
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
    guidance: [
      {
        title: "Choose compatibility before file size",
        body:
          "JPEG is still a reliable choice for photo uploads, PNG is better for screenshots and transparent artwork, WebP is a strong web default, and AVIF can be useful when the destination supports newer formats.",
      },
      {
        title: "Make edits in the same export",
        body:
          "Resizing, rotating, and adjusting quality in one pass helps avoid repeated recompression. That matters most for JPEG photos, where saving the same image multiple times can introduce visible artifacts.",
      },
    ],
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
    guidance: [
      {
        title: "Use JPG when a site rejects HEIC",
        body:
          "Many iPhone photos are saved as HEIC, but older forms, job portals, CMS uploads, and support desks often expect JPG. Converting to JPEG makes the image easier to attach and preview almost anywhere.",
      },
      {
        title: "Keep the original HEIC when quality matters",
        body:
          "JPEG is widely compatible, but it is a lossy export. Save the original HEIC separately if you may need the highest-quality source later for editing, archiving, or printing.",
      },
    ],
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
    guidance: [
      {
        title: "Know what PNG conversion can change",
        body:
          "Converting a JPG to PNG can satisfy a format requirement, but it cannot restore transparency or detail that was lost when the image became JPEG. Use it when the destination requires PNG, not as a quality recovery step.",
      },
      {
        title: "Use PNG for crisp non-photo graphics",
        body:
          "PNG is helpful for screenshots, interface captures, charts, and artwork with hard edges. For large camera photos, JPEG or WebP usually creates a much smaller file.",
      },
    ],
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
    guidance: [
      {
        title: "Use JPG for photo-style images",
        body:
          "PNG files can be unnecessarily large for photographs. JPEG output is often better for resumes, applications, listing photos, and support forms where the destination wants a smaller image attachment.",
      },
      {
        title: "Preview graphics with transparency",
        body:
          "JPEG does not support transparency. If the original PNG has transparent edges or logo artwork, check the preview before using the JPG result in a design or upload flow.",
      },
    ],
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
    guidance: [
      {
        title: "Crop around the subject",
        body:
          "Square avatars usually work best when the face, logo, or main subject is centered with a little breathing room. A 512 by 512 export is a practical default for many profile systems.",
      },
      {
        title: "Keep a reusable original",
        body:
          "Profile sites often crop the image again after upload. Keep the uncropped source file so you can make a wider or tighter version without degrading the same square export repeatedly.",
      },
    ],
  },
];

export const faqItems = [
  {
    question: "Is Free Image Helper free?",
    answer: "Yes. The tool is free to use and does not require an account.",
  },
  {
    question: "Are uploaded images stored?",
    answer: "No. Images are processed by the image service for the conversion response and are not intentionally stored by the app.",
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

export const contentGuides = [
  {
    slug: "format-choice",
    title: "Choose the output format by destination",
    body:
      "WebP is a strong default for website images because it usually keeps quality high at a smaller file size. JPEG is practical for photo uploads and forms, PNG is better for screenshots or transparent artwork, and AVIF can be useful when the destination supports newer formats.",
  },
  {
    slug: "dimension-control",
    title: "Resize for the place the image will be used",
    body:
      "A 1600 pixel wide export is enough for many full-width web layouts, while square profile photos often need exact dimensions such as 512 by 512. Keeping enlargement disabled prevents small originals from becoming soft or stretched.",
  },
  {
    slug: "quality-balance",
    title: "Balance quality, file size, and compatibility",
    body:
      "Lower quality settings can shrink photos quickly, but logos, text, and interface screenshots often need PNG or lossless WebP. The best result depends on whether the image is headed to a website, email, form upload, product listing, or profile.",
  },
] as const;

export const publisherChecklist = [
  "One image is processed at a time so the settings stay clear and predictable.",
  "The tool does not require an account before resizing, converting, or compressing an image.",
  "Search-task pages describe the specific job they support, including resize, compression, WebP conversion, HEIC to JPG, and profile-photo workflows.",
] as const;

export const publisherPages: PublisherPage[] = [
  {
    slug: "about",
    path: "/about/",
    navLabel: "About",
    title: "About Free Image Helper | Free Image Helper",
    description:
      "Learn what Free Image Helper does, how the image tool is funded, and how the site keeps the upload workflow simple.",
    intro:
      "Free Image Helper is a practical browser-based image utility for everyday resize, compression, conversion, and profile-photo jobs.",
    sections: [
      {
        heading: "What the site is for",
        paragraphs: [
          "The site is built for people who need one clear image task done quickly: reduce a photo before uploading it, convert a file to a more compatible format, prepare a website image, or create a square profile photo.",
          "The main tool keeps the workflow narrow on purpose. Upload one image, choose output settings, preview the result, and download the converted file without creating an account.",
        ],
        bullets: [
          "Resize by width, height, or square crop.",
          "Export WebP, JPEG, PNG, or AVIF in the Cloudflare Worker path.",
          "Compress photos and graphics with quality and format controls.",
          "Use task-specific pages for common searches such as HEIC to JPG, PNG to JPG, and profile-photo resizing.",
        ],
      },
      {
        heading: "How the site is funded",
        paragraphs: [
          "Free Image Helper can display clearly labeled advertising placements through Google AdSense. Ads are kept outside the conversion form so the tool remains usable without a sign-up wall or forced download step.",
          "Ad revenue helps keep the core image workflow free. The editorial guidance on the site is written to help users choose better settings, not to require a paid upgrade.",
        ],
      },
      {
        heading: "Editorial approach",
        paragraphs: [
          "The guidance pages focus on concrete image decisions: which format to choose, how large an export should be, when compression can damage readability, and when compatibility matters more than maximum compression.",
          "Pages are updated as the supported Worker runtime and common upload destinations change.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    path: "/privacy/",
    navLabel: "Privacy",
    title: "Privacy Policy | Free Image Helper",
    description:
      "Privacy details for Free Image Helper, including uploaded images, server logs, cookies, and Google AdSense advertising disclosures.",
    intro:
      "This policy explains what Free Image Helper processes, what the site avoids storing, and how advertising technologies may operate when ads are enabled.",
    updatedAt: "June 28, 2026",
    sections: [
      {
        heading: "Uploaded images",
        paragraphs: [
          "Free Image Helper accepts one uploaded image at a time so the server can resize, convert, or compress it. The app does not ask for an account and does not intentionally store uploaded image files after the conversion response is created.",
          "Images and selected settings are transmitted to the server for processing. The result is returned to the browser as a downloadable file.",
        ],
      },
      {
        heading: "Basic technical data",
        paragraphs: [
          "Like most websites, the hosting and security infrastructure may process technical data such as IP address, user agent, request path, timestamps, error details, and approximate region. This data is used for security, abuse prevention, debugging, and reliability.",
          "The site does not sell uploaded images or require profile information to use the converter.",
        ],
      },
      {
        heading: "Google AdSense and cookies",
        paragraphs: [
          "When advertising is enabled, Google AdSense and its advertising partners may use cookies, device identifiers, or similar technologies to serve ads, measure ad performance, limit repeat ads, and help detect invalid traffic.",
          "Google and third-party ad vendors may use information from visits to this and other websites to provide personalized or non-personalized ads, depending on user settings, region, consent status, and Google account choices.",
          "Users can manage Google ad personalization at https://adssettings.google.com/ and can learn more about Google's advertising technologies at https://policies.google.com/technologies/ads.",
        ],
      },
      {
        heading: "Local browser storage",
        paragraphs: [
          "The app may store a language preference in the browser so the interface can reopen in the selected language. Conversion files are not intentionally stored in local browser storage by the app.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "For privacy, advertising, or site policy questions, contact info@yeetum.com.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    path: "/terms/",
    navLabel: "Terms",
    title: "Terms of Use | Free Image Helper",
    description:
      "Terms for using Free Image Helper, including acceptable use, user responsibility for uploaded images, and advertising-supported access.",
    intro:
      "These terms describe the basic rules for using the Free Image Helper website and image conversion tool.",
    updatedAt: "June 28, 2026",
    sections: [
      {
        heading: "Use of the tool",
        paragraphs: [
          "Free Image Helper is provided as a free online utility for resizing, converting, and compressing images. The service may change, pause, or limit features as the underlying runtime, hosting, or security needs change.",
          "You are responsible for the images you upload and for confirming that the output file is suitable for your destination before relying on it.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not upload images you do not have permission to process, do not use the service to distribute illegal or harmful material, and do not attempt to bypass upload limits, rate limits, or security controls.",
        ],
        bullets: [
          "Do not abuse the conversion API or automate excessive requests.",
          "Do not upload malware, exploit payloads, or files disguised as images.",
          "Do not use the service in a way that violates another person's privacy or rights.",
        ],
      },
      {
        heading: "Advertising-supported access",
        paragraphs: [
          "The site may show clearly labeled advertisements to keep the core tool free. Ads should not be clicked for the purpose of artificially increasing revenue or testing ad behavior.",
        ],
      },
      {
        heading: "No warranty",
        paragraphs: [
          "The tool is provided as is. Image conversion can fail because of file corruption, unsupported formats, upload size, browser behavior, or platform limitations. Always keep your original file.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "For terms, copyright, or site-use questions, contact info@yeetum.com.",
        ],
      },
    ],
  },
  {
    slug: "contact",
    path: "/contact/",
    navLabel: "Contact",
    title: "Contact Free Image Helper | Free Image Helper",
    description:
      "Contact Free Image Helper for privacy, advertising, accessibility, technical, or site policy questions.",
    intro:
      "Use this page to find the right contact path for Free Image Helper questions, notices, and support requests.",
    sections: [
      {
        heading: "General contact",
        paragraphs: [
          "For privacy questions, advertising questions, policy notices, accessibility feedback, or technical reports, email info@yeetum.com.",
          "Include the page URL, browser, operating system, and a short description of the issue when reporting a broken route or conversion error. Do not send sensitive image files unless they are necessary for the report.",
        ],
      },
      {
        heading: "Image conversion help",
        paragraphs: [
          "If a conversion fails, try a smaller image, a simpler output format such as WebP, JPEG, or PNG, and confirm the file opens locally before uploading it again.",
        ],
      },
      {
        heading: "Advertising and privacy notices",
        paragraphs: [
          "For ad placement, privacy, cookie, or data-use concerns, reference the Privacy Policy and include enough detail to identify the affected page or ad placement.",
        ],
      },
    ],
  },
];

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

export function getPublisherPage(pathname: string) {
  const normalizedPath = normalizePath(pathname);
  return publisherPages.find(page => page.path === normalizedPath);
}

export function getCanonicalUrl(siteUrl: string, pathname = "/") {
  const origin = normalizeSiteUrl(siteUrl);
  const path = normalizePath(pathname);
  return path === "/" ? origin : `${origin}${path.replace(/^\//, "")}`;
}

export function getPageMetadata(siteUrl: string, pathname = "/") {
  const searchPage = getSearchIntentPage(pathname);
  const publisherPage = getPublisherPage(pathname);
  const pagePath = searchPage?.path ?? publisherPage?.path ?? "/";
  const canonical = getCanonicalUrl(siteUrl, pagePath);

  if (searchPage) {
    return {
      canonical,
      description: searchPage.description,
      keywords: [searchPage.phrase, ...searchPage.keywords, "free image helper", "no account image converter"].join(", "),
      title: searchPage.title,
    };
  }

  if (publisherPage) {
    return {
      canonical,
      description: publisherPage.description,
      keywords: [
        "free image helper",
        publisherPage.navLabel.toLowerCase(),
        "privacy",
        "contact",
        "adsense disclosure",
        "image converter policy",
      ].join(", "),
      title: publisherPage.title,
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
    ...publisherPages.map(page => ({ path: page.path, priority: page.slug === "privacy" ? "0.7" : "0.6" })),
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
  const searchPage = getSearchIntentPage(pathname);
  const publisherPage = getPublisherPage(pathname);
  const breadcrumbName = searchPage?.phrase ?? publisherPage?.navLabel;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${origin}#organization`,
      name: productName,
      url: origin,
      logo: `${origin}icon.svg`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "info@yeetum.com",
        url: `${origin}contact/`,
      },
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
      about: { "@id": publisherPage ? `${origin}#organization` : `${origin}#software` },
      inLanguage: "en-US",
    },
  ];

  if (breadcrumbName) {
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
          name: breadcrumbName,
          item: metadata.canonical,
        },
      ],
    });
  }

  if (!publisherPage) {
    graph.push({
      "@type": "HowTo",
      "@id": `${metadata.canonical}#howto`,
      name: searchPage ? searchPage.title.replace(` | ${productName}`, "") : "Resize, convert, or compress an image",
      description: searchPage?.summary ?? "Upload one image, choose output settings, and download the converted result.",
      step: (searchPage?.steps ?? howItWorksSteps).map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        text: step,
      })),
    });
  }

  if (!searchPage && !publisherPage) {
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
    ...publisherPages.map(page => `- ${page.navLabel}: ${getCanonicalUrl(origin, page.path)}`),
    "",
    "## Search Intent Coverage",
    "",
    ...primarySearchTerms.map(term => `- ${term}`),
    "",
    "## Policy and Trust Pages",
    "",
    ...publisherPages.map(page => `- ${page.navLabel}: ${page.description}`),
    "",
    "## Product Facts",
    "",
    "- Pricing: free to use.",
    "- Account: no account needed.",
    "- Processing: uploads are handled by the image service for the conversion response and are not intentionally stored by the app.",
    "- Upload limit: one image at a time, up to 25 MB.",
    "- Export formats: WebP, JPEG, PNG, AVIF, and HEIC when the running server supports the selected format.",
    "- Common upload formats: JPEG, PNG, WebP, HEIC, AVIF, GIF, BMP, and TIFF.",
    "- Revenue model: AdSense placements may appear without blocking the tool.",
    "",
    "## Practical Guidance",
    "",
    ...contentGuides.flatMap(guide => [`- ${guide.title}`, `  ${guide.body}`]),
    "",
    "## Route-Specific Guidance",
    "",
    ...searchIntentPages.flatMap(page => [
      `- ${page.phrase}`,
      ...page.guidance.map(guide => `  - ${guide.title}: ${guide.body}`),
    ]),
    "",
    "## FAQ",
    "",
    ...faqItems.flatMap(item => [`- Q: ${item.question}`, `  A: ${item.answer}`]),
    "",
  ].join("\n");
}

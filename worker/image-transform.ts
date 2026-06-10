const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const outputFormats = ["webp", "jpeg", "png", "avif"] as const;
type OutputFormat = (typeof outputFormats)[number];

const formatExtensions: Record<OutputFormat, string> = {
  avif: "avif",
  jpeg: "jpg",
  png: "png",
  webp: "webp",
};

const outputMimeTypes: Record<OutputFormat, ImageOutputOptions["format"]> = {
  avif: "image/avif",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

type TransformEnv = {
  IMAGES?: ImagesBinding;
};

function badRequest(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

function textValue(form: FormData, name: string, fallback = "") {
  const value = form.get(name);
  return typeof value === "string" ? value : fallback;
}

function boolValue(form: FormData, name: string) {
  return textValue(form, name) === "true";
}

function numberValue(form: FormData, name: string, options: { min: number; max: number; fallback: number }) {
  const raw = textValue(form, name);
  if (!raw) return options.fallback;

  const value = Number(raw);
  if (!Number.isFinite(value)) return options.fallback;
  return Math.min(options.max, Math.max(options.min, value));
}

function optionalInteger(form: FormData, name: string, options: { min: number; max: number }) {
  const raw = textValue(form, name);
  if (!raw) return undefined;

  const value = Number(raw);
  if (!Number.isFinite(value)) return undefined;
  return Math.round(Math.min(options.max, Math.max(options.min, value)));
}

function getOutputFormat(form: FormData): OutputFormat | undefined {
  const value = textValue(form, "format", "webp");
  return outputFormats.includes(value as OutputFormat) ? (value as OutputFormat) : undefined;
}

function cleanBaseName(filename: string) {
  const withoutExtension = filename.replace(/\.[^.]+$/, "");
  const cleaned = withoutExtension.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return cleaned || "image";
}

function getFlipValue(form: FormData): ImageTransform["flip"] | undefined {
  const vertical = boolValue(form, "flip");
  const horizontal = boolValue(form, "flop");

  if (vertical && horizontal) return "hv";
  if (vertical) return "v";
  if (horizontal) return "h";
  return undefined;
}

function getRotateValue(form: FormData): ImageTransform["rotate"] | undefined {
  const rotate = numberValue(form, "rotate", { min: 0, max: 270, fallback: 0 });
  return rotate === 90 || rotate === 180 || rotate === 270 ? rotate : undefined;
}

function getImageDimensions(info: ImageInfoResponse) {
  return "width" in info && "height" in info ? { width: info.width, height: info.height } : undefined;
}

function getOutputDimensions(
  sourceInfo: ImageInfoResponse,
  transform: ImageTransform,
  fitMode: "inside" | "fill",
  withoutEnlargement: boolean,
) {
  const source = getImageDimensions(sourceInfo);
  if (!source) return {};

  let width = transform.width;
  let height = transform.height;

  if (width && height && fitMode === "inside") {
    const scale = Math.min(width / source.width, height / source.height);
    const finalScale = withoutEnlargement ? Math.min(scale, 1) : scale;
    width = Math.max(1, Math.round(source.width * finalScale));
    height = Math.max(1, Math.round(source.height * finalScale));
  } else if (width && !height) {
    const finalWidth = withoutEnlargement ? Math.min(width, source.width) : width;
    width = finalWidth;
    height = Math.max(1, Math.round(source.height * (finalWidth / source.width)));
  } else if (!width && height) {
    const finalHeight = withoutEnlargement ? Math.min(height, source.height) : height;
    height = finalHeight;
    width = Math.max(1, Math.round(source.width * (finalHeight / source.height)));
  } else if (!width && !height) {
    width = source.width;
    height = source.height;
  }

  if (transform.rotate === 90 || transform.rotate === 270) {
    return { height: width, width: height };
  }

  return { height, width };
}

function imageErrorMessage(error: unknown) {
  const code = typeof error === "object" && error && "code" in error ? Number(error.code) : undefined;

  if (code === 9412) {
    return "This does not look like a readable image file.";
  }

  return "The image could not be processed. Try a different file or simpler settings.";
}

export async function transformImageWithCloudflare(request: Request, env: TransformEnv) {
  if (!env.IMAGES) {
    return badRequest("Cloudflare Images is not configured for this Worker.", 503);
  }

  const form = await request.formData();
  const image = form.get("image");

  if (!(image instanceof File)) {
    return badRequest("Upload one image file.");
  }

  if (!image.type.startsWith("image/")) {
    return badRequest("Upload a JPEG, PNG, WebP, HEIC, AVIF, GIF, BMP, or TIFF image.");
  }

  if (image.size > MAX_UPLOAD_BYTES) {
    return badRequest("Images must be 25 MB or smaller.");
  }

  const format = getOutputFormat(form);
  if (!format) {
    return badRequest("This Cloudflare deployment supports WebP, JPEG, PNG, and AVIF output.");
  }

  const fitMode = textValue(form, "fit", "inside") === "fill" ? "fill" : "inside";
  const withoutEnlargement = boolValue(form, "withoutEnlargement");
  const width = optionalInteger(form, "width", { min: 1, max: 12000 });
  const height = optionalInteger(form, "height", { min: 1, max: 12000 });
  const quality = numberValue(form, "quality", { min: 1, max: 100, fallback: 82 });
  const brightness = numberValue(form, "brightness", { min: 0.2, max: 2, fallback: 1 });
  const saturation = numberValue(form, "saturation", { min: 0, max: 2, fallback: 1 });

  const transform: ImageTransform = {};
  if (width) transform.width = width;
  if (height) transform.height = height;
  if (width || height) {
    transform.fit = fitMode === "fill" ? "cover" : withoutEnlargement ? "scale-down" : "contain";
  }

  const rotate = getRotateValue(form);
  if (rotate) transform.rotate = rotate;

  const flip = getFlipValue(form);
  if (flip) transform.flip = flip;

  if (brightness !== 1) transform.brightness = brightness;
  if (saturation !== 1) transform.saturation = saturation;

  try {
    const sourceInfo = await env.IMAGES.info(image.stream());
    const output = await env.IMAGES.input(image.stream()).transform(transform).output({
      format: outputMimeTypes[format],
      quality,
    });
    const response = output.response();
    const headers = new Headers(response.headers);
    const baseName = cleanBaseName(image.name);
    const downloadName = `${baseName}-free-image-helper.${formatExtensions[format]}`;
    const outputDimensions = getOutputDimensions(sourceInfo, transform, fitMode, withoutEnlargement);

    headers.set("Cache-Control", "no-store");
    headers.set("Content-Disposition", `attachment; filename="${downloadName}"`);
    headers.set("Content-Type", output.contentType() || outputMimeTypes[format]);
    headers.set("X-Output-Filename", downloadName);
    headers.set("X-Output-Format", format);
    if (outputDimensions.height) headers.set("X-Output-Height", String(outputDimensions.height));
    if (outputDimensions.width) headers.set("X-Output-Width", String(outputDimensions.width));
    headers.set("X-Source-Format", sourceInfo.format);
    const sourceDimensions = getImageDimensions(sourceInfo);
    if (sourceDimensions) {
      headers.set("X-Source-Height", String(sourceDimensions.height));
      headers.set("X-Source-Width", String(sourceDimensions.width));
    }

    return new Response(response.body, {
      headers,
      status: response.status,
      statusText: response.statusText,
    });
  } catch (error) {
    return badRequest(imageErrorMessage(error), 422);
  }
}

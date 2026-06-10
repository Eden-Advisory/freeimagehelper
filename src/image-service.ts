const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const MAX_PIXELS = 80 * 1000 * 1000;

export const outputFormats = ["webp", "jpeg", "png", "avif", "heic"] as const;
export type OutputFormat = (typeof outputFormats)[number];

const formatExtensions: Record<OutputFormat, string> = {
  webp: "webp",
  jpeg: "jpg",
  png: "png",
  avif: "avif",
  heic: "heic",
};

const mimeTypes: Record<OutputFormat, string> = {
  webp: "image/webp",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  heic: "image/heic",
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

export function getOutputFormat(form: FormData): OutputFormat {
  const value = textValue(form, "format", "webp");
  return outputFormats.includes(value as OutputFormat) ? (value as OutputFormat) : "webp";
}

export function cleanBaseName(filename: string) {
  const withoutExtension = filename.replace(/\.[^.]+$/, "");
  const cleaned = withoutExtension.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return cleaned || "image";
}

function imageErrorMessage(error: unknown) {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";

  if (code === "ERR_IMAGE_FORMAT_UNSUPPORTED") {
    return "This image or output format is not supported on this server. Try WebP, JPEG, or PNG.";
  }

  if (code === "ERR_IMAGE_TOO_MANY_PIXELS") {
    return "This image is too large to process here. Try a smaller image or resize before uploading.";
  }

  if (code === "ERR_IMAGE_UNKNOWN_FORMAT" || code === "ERR_IMAGE_DECODE_FAILED") {
    return "This does not look like a readable image file.";
  }

  return "The image could not be processed. Try a different file or simpler settings.";
}

export async function transformImage(req: Request) {
  const form = await req.formData();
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
  const fit = textValue(form, "fit", "inside") === "fill" ? "fill" : "inside";
  const width = optionalInteger(form, "width", { min: 1, max: 12000 });
  const height = optionalInteger(form, "height", { min: 1, max: 12000 });
  const rotate = numberValue(form, "rotate", { min: 0, max: 270, fallback: 0 });
  const brightness = numberValue(form, "brightness", { min: 0.2, max: 2, fallback: 1 });
  const saturation = numberValue(form, "saturation", { min: 0, max: 2, fallback: 1 });
  const quality = numberValue(form, "quality", { min: 1, max: 100, fallback: 82 });
  const pngCompression = numberValue(form, "pngCompression", { min: 0, max: 9, fallback: 6 });
  const pngColors = numberValue(form, "pngColors", { min: 2, max: 256, fallback: 128 });

  try {
    const source = new Bun.Image(image, { maxPixels: MAX_PIXELS, autoOrient: true });
    const sourceMeta = await source.metadata();
    const pipeline = new Bun.Image(image, { maxPixels: MAX_PIXELS, autoOrient: true });

    if (rotate > 0) {
      pipeline.rotate(rotate);
    }

    if (boolValue(form, "flip")) {
      pipeline.flip();
    }

    if (boolValue(form, "flop")) {
      pipeline.flop();
    }

    if (width || height) {
      const targetWidth = width ?? Math.round((sourceMeta.width / sourceMeta.height) * height!);
      const targetHeight = height;
      pipeline.resize(targetWidth, targetHeight, {
        fit,
        withoutEnlargement: boolValue(form, "withoutEnlargement"),
        filter: "lanczos3",
      });
    }

    if (brightness !== 1 || saturation !== 1) {
      pipeline.modulate({ brightness, saturation });
    }

    switch (format) {
      case "jpeg":
        pipeline.jpeg({ quality, progressive: boolValue(form, "progressive") });
        break;
      case "png":
        pipeline.png({
          compressionLevel: pngCompression,
          palette: boolValue(form, "pngPalette"),
          colors: pngColors,
          dither: boolValue(form, "pngDither"),
        });
        break;
      case "avif":
        pipeline.avif({ quality });
        break;
      case "heic":
        pipeline.heic({ quality });
        break;
      case "webp":
      default:
        pipeline.webp({ quality, lossless: boolValue(form, "lossless") });
        break;
    }

    const output = await pipeline.blob();
    const baseName = cleanBaseName(image.name);
    const downloadName = `${baseName}-free-image-helper.${formatExtensions[format]}`;

    return new Response(output, {
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Content-Type": output.type || mimeTypes[format],
        "X-Output-Filename": downloadName,
        "X-Output-Format": format,
        "X-Output-Height": String(pipeline.height),
        "X-Output-Width": String(pipeline.width),
        "X-Source-Format": sourceMeta.format,
        "X-Source-Height": String(sourceMeta.height),
        "X-Source-Width": String(sourceMeta.width),
      },
    });
  } catch (error) {
    return badRequest(imageErrorMessage(error), 422);
  }
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Download,
  Image as ImageIcon,
  Languages,
  Loader2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { type DragEvent, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./index.css";
import { defaultLanguage, supportedLanguages, type SupportedLanguage } from "./locales";
import {
  contentGuides,
  publisherChecklist,
  publisherPages,
  searchIntentPages,
  type PublisherPage,
  type SearchIntentPage,
} from "./seo";

type OutputFormat = "webp" | "jpeg" | "png" | "avif";
type FitMode = "inside" | "fill";
type AdPlacement = "inline" | "sidebar" | "content";

interface ImageOptions {
  format: OutputFormat;
  width: string;
  height: string;
  fit: FitMode;
  withoutEnlargement: boolean;
  rotate: string;
  flip: boolean;
  flop: boolean;
  quality: string;
  lossless: boolean;
  progressive: boolean;
  brightness: string;
  saturation: string;
  pngCompression: string;
  pngPalette: boolean;
  pngColors: string;
  pngDither: boolean;
}

interface OutputDetails {
  filename: string;
  format: string;
  width: string;
  height: string;
  size: number;
  sourceWidth: string;
  sourceHeight: string;
  sourceFormat: string;
}

interface SiteConfig {
  adsenseClient: string;
  siteUrl: string;
  adSlots: Record<AdPlacement, string>;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const defaultOptions: ImageOptions = {
  format: "webp",
  width: "1600",
  height: "",
  fit: "inside",
  withoutEnlargement: true,
  rotate: "0",
  flip: false,
  flop: false,
  quality: "82",
  lossless: false,
  progressive: true,
  brightness: "1",
  saturation: "1",
  pngCompression: "6",
  pngPalette: false,
  pngColors: "128",
  pngDither: true,
};

const formatLabels: Record<OutputFormat, string> = {
  webp: "WebP",
  jpeg: "JPEG",
  png: "PNG",
  avif: "AVIF",
};

const languageOptions: { value: SupportedLanguage; labelKey: string }[] = supportedLanguages.map(language => ({
  value: language,
  labelKey: `languages.${language}`,
}));

const faqItemKeys = ["free", "storage", "formats", "uploadSize"] as const;
const workflowStepKeys = ["upload", "choose", "download"] as const;
const intentStepKeys = ["one", "two", "three"] as const;

function normalizeAppPath(pathname: string) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

const serverErrorKeys: Record<string, string> = {
  "This image or output format is not supported on this server. Try WebP, JPEG, or PNG.": "errors.unsupportedFormat",
  "This image is too large to process here. Try a smaller image or resize before uploading.": "errors.tooLargeToProcess",
  "This does not look like a readable image file.": "errors.unreadableImage",
  "The image could not be processed. Try a different file or simpler settings.": "errors.processingFailed",
  "Upload one image file.": "errors.uploadOneImage",
  "Upload a JPEG, PNG, WebP, HEIC, AVIF, GIF, BMP, or TIFF image.": "errors.uploadImageFormat",
  "Images must be 25 MB or smaller.": "errors.maxSize",
  "Cloudflare Images is not configured for this Worker.": "errors.convertFailed",
  "This Cloudflare deployment supports WebP, JPEG, PNG, and AVIF output.": "errors.unsupportedFormat",
};

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

function getHeader(headers: Headers, name: string) {
  return headers.get(name) ?? "";
}

function buildFormData(file: File, options: ImageOptions) {
  const formData = new FormData();
  formData.set("image", file);
  formData.set("format", options.format);
  formData.set("width", options.width.trim());
  formData.set("height", options.height.trim());
  formData.set("fit", options.fit);
  formData.set("withoutEnlargement", String(options.withoutEnlargement));
  formData.set("rotate", options.rotate);
  formData.set("flip", String(options.flip));
  formData.set("flop", String(options.flop));
  formData.set("quality", options.quality);
  formData.set("lossless", String(options.lossless));
  formData.set("progressive", String(options.progressive));
  formData.set("brightness", options.brightness);
  formData.set("saturation", options.saturation);
  formData.set("pngCompression", options.pngCompression);
  formData.set("pngPalette", String(options.pngPalette));
  formData.set("pngColors", options.pngColors);
  formData.set("pngDither", String(options.pngDither));
  return formData;
}

function canLoadAdsense(config: SiteConfig) {
  if (!config.adsenseClient) return false;

  try {
    const configuredHostname = new URL(config.siteUrl).hostname.replace(/^www\./, "");
    const currentHostname = location.hostname.replace(/^www\./, "");
    return configuredHostname === currentHostname;
  } catch {
    return false;
  }
}

function emptySiteConfig(): SiteConfig {
  return { adsenseClient: "", siteUrl: "", adSlots: { content: "", inline: "", sidebar: "" } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSiteConfig(value: unknown): SiteConfig {
  if (!isRecord(value) || !isRecord(value.adSlots)) return emptySiteConfig();

  return {
    adsenseClient: typeof value.adsenseClient === "string" ? value.adsenseClient : "",
    adSlots: {
      content: typeof value.adSlots.content === "string" ? value.adSlots.content : "",
      inline: typeof value.adSlots.inline === "string" ? value.adSlots.inline : "",
      sidebar: typeof value.adSlots.sidebar === "string" ? value.adSlots.sidebar : "",
    },
    siteUrl: typeof value.siteUrl === "string" ? value.siteUrl : "",
  };
}

export function App() {
  const { i18n, t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState("");
  const [outputUrl, setOutputUrl] = useState("");
  const [outputDetails, setOutputDetails] = useState<OutputDetails | null>(null);
  const [options, setOptions] = useState<ImageOptions>(defaultOptions);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const detectedLanguage = (i18n.resolvedLanguage ?? i18n.language ?? defaultLanguage).split("-")[0];
  const activeLanguage = supportedLanguages.includes(detectedLanguage as SupportedLanguage)
    ? (detectedLanguage as SupportedLanguage)
    : defaultLanguage;
  const activeIntentPage = searchIntentPages.find(page => page.path === normalizeAppPath(location.pathname));
  const activePublisherPage = publisherPages.find(page => page.path === normalizeAppPath(location.pathname));

  useEffect(() => {
    document.documentElement.lang = activeLanguage;
    const pageTitle = activePublisherPage?.title ?? activeIntentPage?.title ?? t("meta.title");
    const pageDescription = activePublisherPage?.description ?? activeIntentPage?.description ?? t("meta.description");

    document.title = pageTitle;

    const metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    metaDescription?.setAttribute("content", pageDescription);

    const openGraphTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    openGraphTitle?.setAttribute("content", pageTitle);

    const openGraphDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    openGraphDescription?.setAttribute("content", pageDescription);

    const twitterTitle = document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]');
    twitterTitle?.setAttribute("content", pageTitle);

    const twitterDescription = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
    twitterDescription?.setAttribute("content", pageDescription);
  }, [activeIntentPage, activeLanguage, activePublisherPage, t]);

  useEffect(() => {
    if (!file) {
      setSourcePreviewUrl("");
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setSourcePreviewUrl(nextUrl);
    return () => URL.revokeObjectURL(nextUrl);
  }, [file]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const selectedFormatLabel = t(`formats.${options.format}`, { defaultValue: formatLabels[options.format] });
  const canConvert = Boolean(file) && !isProcessing;

  const sourceSummary = useMemo(() => {
    if (!file) return t("source.empty");
    return t("source.summary", { name: file.name, size: formatBytes(file.size) });
  }, [file, t]);

  const translateServerError = (message?: string) => {
    if (!message) return t("errors.convertFailed");
    const key = serverErrorKeys[message];
    return key ? t(key) : message;
  };

  const updateOption = <K extends keyof ImageOptions>(key: K, value: ImageOptions[K]) => {
    setOptions(current => ({ ...current, [key]: value }));
  };

  const resetOutput = () => {
    setOutputDetails(null);
    setOutputUrl(current => {
      if (current) URL.revokeObjectURL(current);
      return "";
    });
  };

  const pickFile = (nextFile?: File) => {
    if (!nextFile) return;

    setError("");
    resetOutput();
    setFile(nextFile);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    pickFile(event.dataTransfer.files[0]);
  };

  const applyPreset = (preset: "web" | "avatar" | "original" | "png") => {
    if (preset === "web") {
      setOptions(current => ({
        ...current,
        format: "webp",
        width: "1600",
        height: "",
        fit: "inside",
        quality: "82",
        withoutEnlargement: true,
        pngPalette: false,
      }));
    }

    if (preset === "avatar") {
      setOptions(current => ({
        ...current,
        format: "jpeg",
        width: "512",
        height: "512",
        fit: "fill",
        quality: "88",
        progressive: true,
      }));
    }

    if (preset === "original") {
      setOptions(current => ({
        ...current,
        width: "",
        height: "",
        fit: "inside",
        withoutEnlargement: true,
      }));
    }

    if (preset === "png") {
      setOptions(current => ({
        ...current,
        format: "png",
        width: "",
        height: "",
        pngCompression: "8",
        pngPalette: true,
        pngColors: "128",
        pngDither: true,
      }));
    }
  };

  const clearFile = () => {
    setFile(null);
    setError("");
    resetOutput();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const convertImage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError(t("errors.chooseImage"));
      return;
    }

    setIsProcessing(true);
    setError("");
    resetOutput();

    try {
      const response = await fetch("/api/transform", {
        method: "POST",
        body: buildFormData(file, options),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(translateServerError(data?.error));
      }

      const outputBlob = await response.blob();
      const nextOutputUrl = URL.createObjectURL(outputBlob);

      setOutputUrl(nextOutputUrl);
      setOutputDetails({
        filename: getHeader(response.headers, "x-output-filename") || `free-image-helper.${options.format}`,
        format: getHeader(response.headers, "x-output-format") || options.format,
        width: getHeader(response.headers, "x-output-width"),
        height: getHeader(response.headers, "x-output-height"),
        size: outputBlob.size,
        sourceWidth: getHeader(response.headers, "x-source-width"),
        sourceHeight: getHeader(response.headers, "x-source-height"),
        sourceFormat: getHeader(response.headers, "x-source-format"),
      });
    } catch (convertError) {
      setError(convertError instanceof Error ? convertError.message : t("errors.convertFailed"));
    } finally {
      setIsProcessing(false);
    }
  };

  if (activePublisherPage) {
    return <PublisherPageView page={activePublisherPage} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-950">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-2 text-sm font-medium text-emerald-700">{t("app.tagline")}</p>
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{t("app.name")}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              {t("app.description")}
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            {languageOptions.length > 1 ? (
              <div className="flex items-center gap-2">
                <Languages className="size-4 text-emerald-700" />
                <Label htmlFor="language-select" className="sr-only">
                  {t("language.label")}
                </Label>
                <Select value={activeLanguage} onValueChange={value => void i18n.changeLanguage(value)}>
                  <SelectTrigger id="language-select" aria-label={t("language.label")} className="w-44 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languageOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2 text-sm text-slate-700 lg:justify-end">
              <span className="rounded-md border bg-slate-50 px-3 py-2">{t("badges.noSignUp")}</span>
              <span className="rounded-md border bg-slate-50 px-3 py-2">{t("badges.noPaywall")}</span>
              <span className="rounded-md border bg-slate-50 px-3 py-2">{t("badges.noStoredFiles")}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <AdSlot placement="inline" className="mb-4 lg:hidden" />

        <PublisherIntro page={activeIntentPage} />

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="grid gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(360px,0.65fr)]">
            <Card className="rounded-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <ImageIcon className="size-5 text-emerald-700" />
                  {t("form.convertTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={convertImage} className="grid gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="image-file">{t("form.imageFile")}</Label>
                    <label
                      htmlFor="image-file"
                      onDragOver={event => event.preventDefault()}
                      onDrop={handleDrop}
                      className="flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50"
                    >
                      <Upload className="size-8 text-emerald-700" />
                      <span className="text-base font-medium">{t("form.dropPrompt")}</span>
                      <span className="text-sm text-slate-600">{t("form.dropHint")}</span>
                      <Input
                        ref={fileInputRef}
                        id="image-file"
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={event => pickFile(event.currentTarget.files?.[0])}
                      />
                    </label>
                    <div className="flex items-center justify-between gap-3 rounded-md border bg-white px-3 py-2 text-sm text-slate-700">
                      <span className="truncate">{sourceSummary}</span>
                      {file ? (
                        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("form.removeImage")} onClick={clearFile}>
                          <X className="size-4" />
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-3">
                    <Label>{t("form.fastPresets")}</Label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <Button type="button" variant="outline" onClick={() => applyPreset("web")}>
                        {t("presets.web")}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => applyPreset("avatar")}>
                        {t("presets.avatar")}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => applyPreset("original")}>
                        {t("presets.original")}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => applyPreset("png")}>
                        {t("presets.png")}
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-4 rounded-md border bg-white p-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="grid gap-2">
                        <Label>{t("form.format")}</Label>
                        <Select value={options.format} onValueChange={value => updateOption("format", value as OutputFormat)}>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="webp">{t("formats.webp")}</SelectItem>
                            <SelectItem value="jpeg">{t("formats.jpeg")}</SelectItem>
                            <SelectItem value="png">{t("formats.png")}</SelectItem>
                            <SelectItem value="avif">{t("formats.avif")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="width">{t("form.width")}</Label>
                        <Input
                          id="width"
                          inputMode="numeric"
                          placeholder={t("form.auto")}
                          value={options.width}
                          onChange={event => updateOption("width", event.target.value)}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="height">{t("form.height")}</Label>
                        <Input
                          id="height"
                          inputMode="numeric"
                          placeholder={t("form.auto")}
                          value={options.height}
                          onChange={event => updateOption("height", event.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <Label htmlFor="quality">{t("form.quality")}</Label>
                        <span className="text-sm text-slate-600">{options.quality}</span>
                      </div>
                      <input
                        id="quality"
                        type="range"
                        min="1"
                        max="100"
                        value={options.quality}
                        onChange={event => updateOption("quality", event.target.value)}
                        className="w-full accent-emerald-700"
                        disabled={options.format === "png"}
                      />
                    </div>
                  </div>

                  <details className="rounded-md border bg-white p-4">
                    <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium">
                      <SlidersHorizontal className="size-4 text-emerald-700" />
                      {t("form.advancedSettings")}
                    </summary>
                    <div className="mt-4 grid gap-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <Label>{t("form.resizeFit")}</Label>
                          <Select value={options.fit} onValueChange={value => updateOption("fit", value as FitMode)}>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="inside">{t("fit.inside")}</SelectItem>
                              <SelectItem value="fill">{t("fit.fill")}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <label className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            checked={options.withoutEnlargement}
                            onChange={event => updateOption("withoutEnlargement", event.target.checked)}
                            className="size-4 accent-emerald-700"
                          />
                          {t("form.withoutEnlargement")}
                        </label>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <Button
                          type="button"
                          variant={options.rotate === "90" ? "default" : "outline"}
                          onClick={() => updateOption("rotate", options.rotate === "90" ? "0" : "90")}
                        >
                          <RotateCw className="size-4" />
                          {t("form.rotate90")}
                        </Button>
                        <Button
                          type="button"
                          variant={options.flip ? "default" : "outline"}
                          onClick={() => updateOption("flip", !options.flip)}
                        >
                          <RotateCcw className="size-4" />
                          {t("form.flipVertical")}
                        </Button>
                        <Button
                          type="button"
                          variant={options.flop ? "default" : "outline"}
                          onClick={() => updateOption("flop", !options.flop)}
                        >
                          <RotateCw className="size-4" />
                          {t("form.flipHorizontal")}
                        </Button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="brightness">{t("form.brightness")}</Label>
                            <span className="text-sm text-slate-600">{options.brightness}</span>
                          </div>
                          <input
                            id="brightness"
                            type="range"
                            min="0.2"
                            max="2"
                            step="0.05"
                            value={options.brightness}
                            onChange={event => updateOption("brightness", event.target.value)}
                            className="w-full accent-emerald-700"
                          />
                        </div>
                        <div className="grid gap-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="saturation">{t("form.saturation")}</Label>
                            <span className="text-sm text-slate-600">{options.saturation}</span>
                          </div>
                          <input
                            id="saturation"
                            type="range"
                            min="0"
                            max="2"
                            step="0.05"
                            value={options.saturation}
                            onChange={event => updateOption("saturation", event.target.value)}
                            className="w-full accent-emerald-700"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 rounded-md bg-slate-50 p-3">
                        <p className="text-sm font-medium">{t("form.formatExtras")}</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="flex items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              checked={options.lossless}
                              onChange={event => updateOption("lossless", event.target.checked)}
                              className="size-4 accent-emerald-700"
                              disabled={options.format !== "webp"}
                            />
                            {t("form.losslessWebp")}
                          </label>
                          <label className="flex items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              checked={options.progressive}
                              onChange={event => updateOption("progressive", event.target.checked)}
                              className="size-4 accent-emerald-700"
                              disabled={options.format !== "jpeg"}
                            />
                            {t("form.progressiveJpeg")}
                          </label>
                          <label className="flex items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              checked={options.pngPalette}
                              onChange={event => updateOption("pngPalette", event.target.checked)}
                              className="size-4 accent-emerald-700"
                              disabled={options.format !== "png"}
                            />
                            {t("form.palettePng")}
                          </label>
                          <label className="flex items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              checked={options.pngDither}
                              onChange={event => updateOption("pngDither", event.target.checked)}
                              className="size-4 accent-emerald-700"
                              disabled={options.format !== "png" || !options.pngPalette}
                            />
                            {t("form.pngDither")}
                          </label>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="grid gap-2">
                            <Label htmlFor="png-compression">{t("form.pngCompression")}</Label>
                            <Input
                              id="png-compression"
                              inputMode="numeric"
                              value={options.pngCompression}
                              onChange={event => updateOption("pngCompression", event.target.value)}
                              disabled={options.format !== "png"}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="png-colors">{t("form.pngColors")}</Label>
                            <Input
                              id="png-colors"
                              inputMode="numeric"
                              value={options.pngColors}
                              onChange={event => updateOption("pngColors", event.target.value)}
                              disabled={options.format !== "png" || !options.pngPalette}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </details>

                  {error ? (
                    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
                  ) : null}

                  <Button type="submit" size="lg" disabled={!canConvert} className="w-full">
                    {isProcessing ? <Loader2 className="size-4 animate-spin" /> : <ImageIcon className="size-4" />}
                    {isProcessing ? t("actions.processing") : t("actions.createImage", { format: selectedFormatLabel })}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="rounded-md">
              <CardHeader>
                <CardTitle className="text-xl">{t("preview.title")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-3">
                  <PreviewPanel
                    title={t("preview.original")}
                    url={sourcePreviewUrl}
                    emptyText={t("preview.uploadEmpty")}
                    imageAlt={t("preview.originalAlt")}
                  />
                  <PreviewPanel
                    title={t("preview.result")}
                    url={outputUrl}
                    emptyText={t("preview.resultEmpty")}
                    imageAlt={t("preview.resultAlt")}
                  />
                </div>

                {outputDetails ? (
                  <div className="grid gap-4 rounded-md border bg-emerald-50 p-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <Metric
                        label={t("metrics.output")}
                        value={t(`formats.${outputDetails.format}`, {
                          defaultValue: formatLabels[outputDetails.format as OutputFormat] ?? outputDetails.format,
                        })}
                      />
                      <Metric label={t("metrics.fileSize")} value={formatBytes(outputDetails.size)} />
                      <Metric label={t("metrics.newSize")} value={`${outputDetails.width} x ${outputDetails.height}`} />
                      <Metric label={t("metrics.original")} value={`${outputDetails.sourceWidth} x ${outputDetails.sourceHeight}`} />
                    </div>
                    <Button asChild size="lg">
                      <a href={outputUrl} download={outputDetails.filename}>
                        <Download className="size-4" />
                        {t("actions.downloadImage")}
                      </a>
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-md border bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    {t("preview.waitingDownload")}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>

          <aside className="grid content-start gap-4">
            <AdSlot placement="sidebar" className="hidden lg:grid" />
            <div className="rounded-md border bg-white p-4">
              <h2 className="text-lg font-semibold">{t("searchTasks.title")}</h2>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-slate-700">
                {searchIntentPages.slice(0, 6).map(page => (
                  <li key={page.slug}>
                    <a className="text-emerald-800 underline-offset-4 hover:underline" href={page.path}>
                      {t(`intentPages.${page.slug}.phrase`, { defaultValue: page.phrase })}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <InfoBlock
            title={t("info.resize.title")}
            body={t("info.resize.body")}
          />
          <InfoBlock
            title={t("info.webp.title")}
            body={t("info.webp.body")}
          />
          <InfoBlock
            title={t("info.free.title")}
            body={t("info.free.body")}
          />
        </section>

        {activeIntentPage ? <SearchIntentDetail page={activeIntentPage} /> : <SearchIntentIndex />}

        <GuidanceSection />

        <AdSlot placement="content" className="mt-6" reserveSpace={false} />

        <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.75fr)_minmax(320px,0.5fr)]">
          <div className="rounded-md border bg-white p-5">
            <h2 className="text-lg font-semibold">{t("faq.title")}</h2>
            <div className="mt-4 grid gap-4">
              {faqItemKeys.map(key => (
                <article key={key} className="grid gap-1">
                  <h3 className="text-sm font-semibold text-slate-950">{t(`faq.items.${key}.question`)}</h3>
                  <p className="text-sm leading-6 text-slate-600">{t(`faq.items.${key}.answer`)}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-md border bg-white p-5">
            <h2 className="text-lg font-semibold">{t("workflow.title")}</h2>
            <ol className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              {workflowStepKeys.map(key => (
                <li key={key}>{t(`workflow.steps.${key}`)}</li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function PublisherPageView({ page }: { page: PublisherPage }) {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-950">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-5 sm:px-6 lg:px-8">
          <a href="/" className="text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline">
            Free Image Helper
          </a>
          <div>
            <p className="mb-2 text-sm font-medium text-emerald-700">Site information</p>
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{page.title.replace(" | Free Image Helper", "")}</h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{page.intro}</p>
            {page.updatedAt ? <p className="mt-2 text-sm text-slate-500">Last updated: {page.updatedAt}</p> : null}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px] lg:px-8">
        <article className="rounded-md border bg-white p-5">
          <div className="grid gap-6">
            {page.sections.map(section => (
              <section key={section.heading}>
                <h2 className="text-xl font-semibold text-slate-950">{section.heading}</h2>
                <div className="mt-3 grid gap-3 text-sm leading-6 text-slate-600">
                  {section.paragraphs.map(paragraph => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets ? (
                  <ul className="mt-4 grid gap-2 text-sm leading-6 text-slate-700">
                    {section.bullets.map(item => (
                      <li key={item} className="rounded-md bg-slate-50 px-3 py-2">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </article>

        <aside className="grid content-start gap-4">
          <nav className="rounded-md border bg-white p-4" aria-label="Site information pages">
            <h2 className="text-sm font-semibold uppercase tracking-normal text-slate-500">Site pages</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {publisherPages.map(item => (
                <li key={item.slug}>
                  <a className="text-emerald-800 underline-offset-4 hover:underline" href={item.path}>
                    {item.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="rounded-md border bg-white p-4" aria-label="Image tool pages">
            <h2 className="text-sm font-semibold uppercase tracking-normal text-slate-500">Image tasks</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {searchIntentPages.slice(0, 5).map(item => (
                <li key={item.slug}>
                  <a className="text-emerald-800 underline-offset-4 hover:underline" href={item.path}>
                    {item.phrase}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-8 border-t bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm text-slate-600 sm:px-6 lg:px-8">
        <nav className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Footer">
          <a className="font-medium text-emerald-800 underline-offset-4 hover:underline" href="/">
            Image tool
          </a>
          {publisherPages.map(page => (
            <a key={page.slug} className="font-medium text-emerald-800 underline-offset-4 hover:underline" href={page.path}>
              {page.navLabel}
            </a>
          ))}
        </nav>
        <p>
          Free Image Helper is advertising supported. Ads, when enabled, are labeled as advertisements and explained in
          the Privacy Policy.
        </p>
      </div>
    </footer>
  );
}

function getIntentHeading(page: SearchIntentPage) {
  return page.title.replace(" | Free Image Helper", "");
}

function PublisherIntro({ page }: { page?: SearchIntentPage }) {
  const { t } = useTranslation();
  const heading = page
    ? t(`intentPages.${page.slug}.title`, { defaultValue: getIntentHeading(page) })
    : t("publisherIntro.title", {
        defaultValue: "Resize, convert, and compress images with practical settings",
      });
  const body = page
    ? t(`intentPages.${page.slug}.summary`, { defaultValue: page.summary })
    : t("publisherIntro.body", {
        defaultValue:
          "Free Image Helper is built for common image jobs: reducing file size for forms, preparing photos for websites, converting formats for compatibility, and making square profile images without creating an account.",
      });

  return (
    <section className="grid gap-4 rounded-md border bg-white p-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(280px,0.55fr)]">
      <div>
        <p className="text-sm font-medium text-emerald-700">
          {t("publisherIntro.eyebrow", { defaultValue: "Image editing guidance" })}
        </p>
        <h2 className="mt-1 text-2xl font-semibold leading-tight text-slate-950">{heading}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
      </div>
      <ul className="grid gap-2 text-sm leading-6 text-slate-700">
        {publisherChecklist.map((item, index) => (
          <li key={item} className="rounded-md bg-slate-50 px-3 py-2">
            {t(`publisherIntro.checklist.${index}`, { defaultValue: item })}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PreviewPanel({ title, url, emptyText, imageAlt }: { title: string; url: string; emptyText: string; imageAlt: string }) {
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border bg-slate-100">
        {url ? (
          <img src={url} alt={imageAlt} className="h-full w-full object-contain" />
        ) : (
          <p className="px-6 text-center text-sm text-slate-500">{emptyText}</p>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white p-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function GuidanceSection() {
  const { t } = useTranslation();

  return (
    <section className="mt-6">
      <div className="mb-4 max-w-3xl">
        <h2 className="text-lg font-semibold">
          {t("contentGuides.title", { defaultValue: "Practical image guidance" })}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {t("contentGuides.body", {
            defaultValue:
              "Use these rules of thumb before choosing resize, format, and quality settings. They help keep images useful for real upload destinations instead of only chasing the smallest possible file.",
          })}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {contentGuides.map(guide => (
          <article key={guide.slug} className="rounded-md border bg-white p-5">
            <h3 className="text-base font-semibold text-slate-950">
              {t(`contentGuides.items.${guide.slug}.title`, { defaultValue: guide.title })}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {t(`contentGuides.items.${guide.slug}.body`, { defaultValue: guide.body })}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function InfoBlock({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-md border bg-white p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
    </article>
  );
}

function SearchIntentIndex() {
  const { t } = useTranslation();

  return (
    <section className="mt-6 rounded-md border bg-white p-5">
      <h2 className="text-lg font-semibold">{t("searchIntentIndex.title")}</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {searchIntentPages.map(page => (
          <a
            key={page.slug}
            href={page.path}
            className="rounded-md border bg-slate-50 p-4 text-sm transition hover:border-emerald-500 hover:bg-emerald-50"
          >
            <span className="font-semibold text-slate-950">
              {t(`intentPages.${page.slug}.phrase`, { defaultValue: page.phrase })}
            </span>
            <span className="mt-2 block leading-6 text-slate-600">
              {t(`intentPages.${page.slug}.summary`, { defaultValue: page.summary })}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function SearchIntentDetail({ page }: { page: SearchIntentPage }) {
  const { t } = useTranslation();

  return (
    <section className="mt-6 rounded-md border bg-white p-5">
      <p className="text-sm font-medium text-emerald-700">{t("searchIntentDetail.eyebrow")}</p>
      <h2 className="mt-1 text-2xl font-semibold">
        {t(`intentPages.${page.slug}.title`, { defaultValue: page.title.replace(" | Free Image Helper", "") })}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
        {t(`intentPages.${page.slug}.summary`, { defaultValue: page.summary })}
      </p>
      <ol className="mt-4 grid gap-3 text-sm leading-6 text-slate-700 md:grid-cols-3">
        {intentStepKeys.map((key, index) => (
          <li key={key} className="rounded-md bg-slate-50 p-3">
            {t(`intentPages.${page.slug}.steps.${key}`, { defaultValue: page.steps[index] ?? "" })}
          </li>
        ))}
      </ol>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {page.guidance.map(guide => (
          <article key={guide.title} className="rounded-md bg-slate-50 p-4">
            <h3 className="text-base font-semibold text-slate-950">{guide.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{guide.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function AdSlot({
  placement,
  className = "",
  reserveSpace = true,
}: {
  placement: AdPlacement;
  className?: string;
  reserveSpace?: boolean;
}) {
  const { t } = useTranslation();
  const adRef = useRef<HTMLModElement>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const slot = config?.adSlots[placement] ?? "";
  const adsenseClient = config?.adsenseClient ?? "";
  const configLoaded = config !== null;
  const loadsAdsense = config ? canLoadAdsense(config) : false;
  const shouldRenderAd = Boolean(loadsAdsense && slot && adsenseClient);
  const adFrameClass = placement === "inline" ? "min-h-[300px] sm:min-h-[320px]" : "min-h-64";

  useEffect(() => {
    let active = true;
    fetch("/api/site-config")
      .then(response => response.json())
      .then(data => {
        if (active) setConfig(parseSiteConfig(data));
      })
      .catch(() => {
        if (active) setConfig(emptySiteConfig());
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!shouldRenderAd) return;

    const adElement = adRef.current;
    if (!adElement || adElement.offsetParent === null) return;

    const existingScript = document.querySelector<HTMLScriptElement>("script[data-free-image-helper-adsense]");
    if (!existingScript) {
      const script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.dataset.freeImageHelperAdsense = "true";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`;
      document.head.appendChild(script);
    }

    window.adsbygoogle ??= [];
    window.adsbygoogle.push({});
  }, [adsenseClient, shouldRenderAd, slot]);

  if (!shouldRenderAd && (configLoaded || !reserveSpace)) return null;

  return (
    <div className={`rounded-md border bg-white p-3 shadow-sm ${className}`} aria-label={t("ads.advertisement")}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-normal text-slate-500">{t("ads.advertisement")}</p>
      {shouldRenderAd ? (
        <ins
          ref={adRef}
          className={`adsbygoogle block w-full ${adFrameClass}`}
          data-ad-client={adsenseClient}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className={`w-full rounded-md bg-slate-100 ${adFrameClass}`} aria-hidden="true" />
      )}
    </div>
  );
}

export default App;

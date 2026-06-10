import { expect, test } from "bun:test";
import { cleanBaseName, getOutputFormat, transformImage } from "./image-service";

const onePixelPng = Uint8Array.fromBase64(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
);

test("sanitizes download base names", () => {
  expect(cleanBaseName("My Vacation Photo (Final).PNG")).toBe("my-vacation-photo-final");
  expect(cleanBaseName(".png")).toBe("image");
});

test("defaults unknown output formats to webp", () => {
  const form = new FormData();
  form.set("format", "exe");

  expect(getOutputFormat(form)).toBe("webp");
});

test("transforms an uploaded image with Bun.Image", async () => {
  const form = new FormData();
  form.set("image", new File([onePixelPng], "sample.png", { type: "image/png" }));
  form.set("format", "webp");
  form.set("width", "16");
  form.set("height", "");
  form.set("fit", "inside");
  form.set("withoutEnlargement", "false");
  form.set("quality", "80");

  const response = await transformImage(
    new Request("http://local.test/api/transform", {
      method: "POST",
      body: form,
    }),
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const blob = await response.blob();
  expect(response.headers.get("content-type")).toBe("image/webp");
  expect(response.headers.get("x-output-filename")).toBe("sample-free-image-helper.webp");
  expect(response.headers.get("x-output-width")).toBe("16");
  expect(response.headers.get("x-output-height")).toBe("16");
  expect(blob.size).toBeGreaterThan(0);
});

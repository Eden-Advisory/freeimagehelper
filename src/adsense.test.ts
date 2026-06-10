import { expect, test } from "bun:test";
import { getAdsTxt } from "./adsense";

test("builds ads.txt from an AdSense client id", () => {
  expect(getAdsTxt({ adsenseClient: "ca-pub-1234567890123456" })).toBe(
    "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
  );
});

test("builds ads.txt from a publisher id", () => {
  expect(getAdsTxt({ publisherId: "pub-1234567890123456" })).toBe(
    "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
  );
});

test("does not publish invalid ads.txt placeholders", () => {
  expect(getAdsTxt({ adsenseClient: "ca-pub-your-publisher-id" })).toBe("");
  expect(getAdsTxt({})).toBe("");
});

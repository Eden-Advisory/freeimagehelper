const adsenseAuthorityId = "f08c47fec0942fa0";

function normalizePublisherId(value?: string) {
  const candidate = value?.trim();
  if (!candidate) return "";

  if (/^pub-\d+$/.test(candidate)) return candidate;
  if (/^ca-pub-\d+$/.test(candidate)) return candidate.replace(/^ca-/, "");

  return "";
}

export function getAdsTxt(options: { adsenseClient?: string; publisherId?: string }) {
  const publisherId = normalizePublisherId(options.publisherId) || normalizePublisherId(options.adsenseClient);
  if (!publisherId) return "";

  return `google.com, ${publisherId}, DIRECT, ${adsenseAuthorityId}\n`;
}

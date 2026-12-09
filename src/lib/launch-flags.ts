import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Pre-launch switch for the Catering pages.
 * false: Catering is hidden on the published site (links removed, URLs return
 * "page not found", noindex) but stays fully usable in Lovable previews.
 * Set to true and publish to launch Catering.
 */
export const CATERING_PUBLIC = false;

const PREVIEW_SUFFIX = /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/;

/** True for Lovable preview/editor hosts and local development, never the public site. */
export function isPreviewHostname(raw: string): boolean {
  const host = raw.toLowerCase().split(":")[0] ?? "";
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (/\.(lovableproject\.com|lovableproject-dev\.com)$/.test(host)) return true;
  if (/^project--[0-9a-f-]{36}-dev\.lovable\.app$/.test(host)) return true;
  const labels = host.split(".");
  const first = labels[0] ?? "";
  if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first) && PREVIEW_SUFFIX.test(host)) return true;
  if (/^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(first) && labels.length >= 4 && PREVIEW_SUFFIX.test(host)) return true;
  return false;
}

const currentHostname = createIsomorphicFn()
  .server(() => new URL(getRequest().url).hostname)
  .client(() => window.location.hostname);

/** Whether Catering pages and links should be shown for the current request. */
export function cateringVisible(): boolean {
  return CATERING_PUBLIC || isPreviewHostname(currentHostname());
}

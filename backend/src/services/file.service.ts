import { env } from "../config/env.js";
import { getStorageProvider } from "./storage/index.js";

// Callers pass either a stored path (e.g. "assets/images/custom/gallery/TOUR-x.png",
// the database driver's bare media id) or a URL form (e.g. "/assets/images/…"
// or "/api/v1/media/<uuid>") back from stored rows. Normalize to the stored
// path before handing it to the provider; a leading slash would resolve
// outside the upload root (local driver) and a media URL prefix would never
// match a media id (database driver), leaking files on replace/remove/delete.
// Full HTTP(S) URLs are external content and are skipped entirely, unless they
// point at this API's own PUBLIC_FILE_BASE_URL.
function stripBaseUrl(value: string): string {
  const base = env.PUBLIC_FILE_BASE_URL.replace(/\/+$/, "");
  if (base && value.startsWith(`${base}/`)) return value.slice(base.length + 1);
  return value;
}

export async function removeStoredFile(storedPath: string | null | undefined) {
  if (!storedPath) return;
  const local = stripBaseUrl(storedPath);
  if (/^https?:\/\//i.test(local)) return;
  const normalized = local
    .replace(/^\/+/, "")
    .replace(/^api\/v1\/media\//, "");
  const provider = await getStorageProvider();
  await provider.delete(normalized);
}

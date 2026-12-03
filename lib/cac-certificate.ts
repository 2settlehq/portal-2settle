/**
 * The CAC certificate travels inside the KYB case's submitted_data as a
 * JPEG data URL: the engine has no file storage, so the browser downscales
 * the photo or scan to fit well under the 1MB server action body limit.
 */

/** Largest data URL accepted, in characters (~520KB of JPEG). */
export const MAX_CAC_IMAGE_CHARS = 700_000;

/** True for a JPEG data URL of an acceptable size, the only form we store or render. */
export function isCacImage(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_CAC_IMAGE_CHARS &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value)
  );
}

"use client";

import { useState } from "react";
import { MAX_CAC_IMAGE_CHARS } from "@/lib/cac-certificate";

/**
 * Photo or scan of the CAC certificate. The browser re-encodes it as a
 * downscaled JPEG (EXIF stripped, size bounded) and submits that as the
 * hidden `cac_certificate` field; the raw file itself is never sent.
 */
export function CacUpload() {
  const [image, setImage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onPick(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Upload a photo or scan (JPG or PNG). PDFs aren't supported yet: take a screenshot of the certificate instead.");
      return;
    }
    setBusy(true);
    try {
      setImage(await toJpeg(file));
    } catch {
      setError("That image couldn't be read. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="field">
      CAC certificate
      <input
        className="input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        // Required only until an image is ready: React resets the form (and
        // this input) after a submit, but the encoded image survives.
        required={!image}
        onChange={(e) => onPick(e.target.files?.[0])}
        style={{ paddingTop: 8 }}
      />
      <input type="hidden" name="cac_certificate" value={image} />
      <span className="hint">{busy ? "Preparing image…" : "A clear photo or scan of your certificate of incorporation. JPG or PNG."}</span>
      {error && <span className="hint" style={{ color: "var(--bad)" }} role="alert">{error}</span>}
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="doc-img" src={image} alt="Your CAC certificate" style={{ maxHeight: 220 }} />
        </>
      )}
    </div>
  );
}

/** Downscale to fit MAX_CAC_IMAGE_CHARS, keeping the text legible as long as possible. */
async function toJpeg(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    let side = 1800;
    let quality = 0.85;
    for (let i = 0; i < 6; i++) {
      const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      // PNG transparency would turn black in a JPEG.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", quality);
      if (url.length <= MAX_CAC_IMAGE_CHARS) return url;
      side = Math.round(side * 0.8);
      quality = Math.max(0.6, quality - 0.07);
    }
    throw new Error("too large");
  } finally {
    bitmap.close();
  }
}

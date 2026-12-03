"use client";

import { useState } from "react";
import { Dialog } from "@/components/dialog";

/** The business's uploaded CAC certificate, with a full-size view. `src` is a validated JPEG data URL. */
export function CertificateImage({ src, businessName }: { src: string; businessName: string }) {
  const [open, setOpen] = useState(false);
  const alt = `CAC certificate uploaded by ${businessName}`;

  return (
    <>
      <button type="button" className="linkbtn" onClick={() => setOpen(true)} aria-label={`View ${alt} full size`}>
        {/* A data URL: next/image can't optimise it and there's nothing to gain. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="doc-img" src={src} alt={alt} />
      </button>
      <Dialog
        open={open}
        wide
        title="CAC certificate"
        onClose={() => setOpen(false)}
        actions={
          <button className="btn pri" type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        }
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="doc-img" src={src} alt={alt} />
      </Dialog>
    </>
  );
}

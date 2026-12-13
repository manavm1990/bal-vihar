"use client";

import dynamic from "next/dynamic";

// Loaded on demand because `next-sanity/hooks` brings in Sanity's whole visual editing package.
const ExitPreview = dynamic(() => import("./exit-preview.client"), { ssr: false });

export default function DisableDraftMode() {
  return <ExitPreview />;
}

import StaticContentPage from "@components/static-content-page";
import { createStaticPageMetadata, STATIC_PAGES } from "@lib/static-page-content";
import type { Metadata } from "next";

const page = STATIC_PAGES.about;

export const metadata: Metadata = createStaticPageMetadata(page);

export default function AboutUsPage() {
  return <StaticContentPage page={page} />;
}

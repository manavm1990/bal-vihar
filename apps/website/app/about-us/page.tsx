import StaticContentPage from "@components/static-content-page";
import { createStaticPageMetadata, staticPages } from "@lib/static-page-content";
import type { Metadata } from "next";

const page = staticPages.about;

export const metadata: Metadata = createStaticPageMetadata(page);

export default function AboutUsPage() {
  return <StaticContentPage page={page} />;
}

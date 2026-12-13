import StaticContentPage from "@components/static-content-page";
import { createStaticPageMetadata, STATIC_PAGES } from "@lib/static-page-content";

const page = STATIC_PAGES.about;
export const metadata = createStaticPageMetadata(page);

export default function AboutUsPage() {
  return <StaticContentPage page={page} variant="columns" />;
}

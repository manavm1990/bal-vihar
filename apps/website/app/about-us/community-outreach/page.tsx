import { PhotoGrid } from "@components/photo-grid";
import StaticContentPage from "@components/static-content-page";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { mapPhotoGallery } from "@lib/sanity/map-photo-gallery";
import { PHOTO_GALLERY_QUERY } from "@lib/sanity/queries";
import { createStaticPageMetadata, STATIC_PAGES } from "@lib/static-page-content";
import type { Metadata } from "next";

const page = STATIC_PAGES.communityOutreach;
const path = "/about-us/community-outreach";

export const metadata: Metadata = createStaticPageMetadata(page);

export default function CommunityOutreachPage() {
  return (
    <StaticContentPage page={page} photoPath={path}>
      <CommunityPhotos />
    </StaticContentPage>
  );
}

async function CommunityPhotos() {
  const gallery = await fetchSanityOrNull(PHOTO_GALLERY_QUERY, "the photo gallery");
  const photos = mapPhotoGallery(gallery?.data)
    .filter((photo) => photo.image?.asset && photo.pages.includes(path))
    .slice(1);

  return photos.length === 0 ? null : (
    <section className="[column-span:all]">
      <PhotoGrid items={photos} />
    </section>
  );
}

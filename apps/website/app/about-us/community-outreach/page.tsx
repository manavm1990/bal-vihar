import SanityImage from "@components/sanity-image";
import StaticContentPage from "@components/static-content-page";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@components/ui/card";
import { H5, MutedP, Ul } from "@components/ui/typography";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { type GalleryPhoto, mapPhotoGallery } from "@lib/sanity/maps/gallery";
import { PHOTO_GALLERY_QUERY } from "@lib/sanity/queries";
import { createStaticPageMetadata, STATIC_PAGES } from "@lib/static-page-content";

const page = STATIC_PAGES.communityOutreach;
export const metadata = createStaticPageMetadata(page);

const path = "/about-us/community-outreach";

export default function CommunityOutreachPage() {
  return (
    <StaticContentPage page={page} variant="columns" photoPath={path} outro={<CommunityPhotos />} />
  );
}

async function CommunityPhotos() {
  const gallery = await fetchSanityOrNull(PHOTO_GALLERY_QUERY, "the photo gallery");
  const photos = mapPhotoGallery(gallery?.data)
    .filter((photo) => photo.image?.asset && photo.pages.includes(path))
    .slice(1);

  return !photos.length ? null : (
    <Card className="mx-auto w-full max-w-5xl">
      <CardHeader>
        <CardTitle>Community photos</CardTitle>
        <CardDescription>Highlights from Bal Vihar events and service projects.</CardDescription>
      </CardHeader>
      <CardContent>
        <Ul variant="unstyled" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {photos.map((item) => (
            <li key={item._key}>
              <PhotoCard item={item} />
            </li>
          ))}
        </Ul>
      </CardContent>
    </Card>
  );
}

interface PhotoCardProps {
  item: GalleryPhoto;
}

function PhotoCard({ item }: PhotoCardProps) {
  return (
    <Card className="h-full">
      <div className="relative aspect-video overflow-hidden rounded-t-lg border-b">
        {item.image ? (
          <SanityImage
            value={item.image}
            fallbackAlt={item.title}
            fill
            width={640}
            height={360}
            sizes="(max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        ) : null}
      </div>

      <CardContent className="space-y-2 p-4">
        <H5 className="text-base">{item.title}</H5>
        {item.schoolYear ? <MutedP>School year: {item.schoolYear}</MutedP> : null}
      </CardContent>
    </Card>
  );
}

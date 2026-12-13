import Article from "@components/article";
import SanityImage from "@components/sanity-image";
import Button from "@components/ui/button";
import { MutedP } from "@components/ui/typography";
import { sanityFetchStaticParams } from "@lib/sanity/fetch";
import type { SanityImageValue } from "@lib/sanity/image";
import { createPhotoMetadata, fetchPhotoAlbum, findAlbumPhoto } from "@lib/sanity/photo-albums";
import { PHOTO_ALBUMS_QUERY } from "@lib/sanity/queries";
import { Share1Icon } from "@radix-ui/react-icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";

const IMAGE_WIDTH = 1536;
const PHOTO_SLIDES = { next: "photo-next", previous: "photo-previous", default: "none" } as const;

export async function generateMetadata({ params }: PhotoPageProps): Promise<Metadata> {
  const { slug, key } = await params;
  const album = await fetchPhotoAlbum(slug, { stega: false });

  return createPhotoMetadata(album, findAlbumPhoto(album, key).index);
}

export async function generateStaticParams() {
  const { data } = await sanityFetchStaticParams({ query: PHOTO_ALBUMS_QUERY });

  return data.flatMap(({ slug, photoKeys }) => (photoKeys ?? []).map((key) => ({ slug, key })));
}

interface PhotoPageProps {
  params: Promise<{ slug: string; key: string }>;
}

export default function PhotoPage({ params }: PhotoPageProps) {
  return (
    <Suspense fallback={<MutedP>Loading photo…</MutedP>}>
      <PhotoContent params={params} />
    </Suspense>
  );
}

async function PhotoContent({ params }: PhotoPageProps) {
  const { slug, key } = await params;
  const album = await fetchPhotoAlbum(slug);
  const { index, photo } = findAlbumPhoto(album, key);
  if (!album || !photo) notFound();

  const caption = photo.caption?.trim();
  const previous = album.photos[index - 1];
  const next = album.photos[index + 1];

  return (
    <Article title={album.title} subtitle={`Photo ${index + 1} of ${album.photos.length}`}>
      <Link href={album.path} prefetch={true} className="block w-fit">
        ← Back to {album.title}
      </Link>
      <ViewTransition name="album-photo" share={PHOTO_SLIDES} default="none">
        <figure className="max-w-3xl space-y-3">
          <ViewTransition name={photo.transitionName} share="photo-morph" default="none">
            <SanityImage
              value={photo}
              width={IMAGE_WIDTH}
              height={getImageHeight(photo)}
              sizes="(min-width: 768px) 48rem, 100vw"
              className="h-auto w-full rounded-lg border"
              priority
            />
          </ViewTransition>
          {caption ? (
            <figcaption className="text-muted-foreground text-sm">{caption}</figcaption>
          ) : null}
        </figure>
      </ViewTransition>
      <Button asChild variant="outline" className="w-fit">
        <a href={photo.shareHref} target="_blank" rel="noopener noreferrer">
          <Share1Icon aria-hidden="true" className="mr-2 size-4" />
          Share on WhatsApp
        </a>
      </Button>
      <nav aria-label="More photos" className="flex max-w-3xl justify-between gap-3">
        {previous ? (
          <Button asChild variant="outline">
            <Link href={previous.path} prefetch={true} transitionTypes={["previous"]}>
              ← Previous photo
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next ? (
          <Button asChild variant="outline">
            <Link href={next.path} prefetch={true} transitionTypes={["next"]}>
              Next photo →
            </Link>
          </Button>
        ) : null}
      </nav>
    </Article>
  );
}

const getImageHeight = (image: SanityImageValue) => {
  const { width, height } = image.asset?.metadata?.dimensions ?? {};

  return width && height ? Math.round((IMAGE_WIDTH * height) / width) : undefined;
};

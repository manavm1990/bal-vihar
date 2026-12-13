import { isHttpError, type SanityClient } from "@sanity/client";

export interface Added {
  link: string;
  assetId: string;
}

export interface Failed {
  link: string;
  reason: string;
}

export type Outcome = Added | Failed;

class PhotoError extends Error {}

const CONCURRENCY = 4;
const FETCH_TIMEOUT_MS = 20_000;
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TOO_BIG = "the picture is over 20 MB";

function describeError(error: unknown) {
  if (error instanceof PhotoError) return error.message;
  if (error instanceof Error && error.name === "TimeoutError")
    return "the site took too long to answer";
  if (isHttpError(error)) return `Sanity would not save it (${error.message})`;

  return "it could not be downloaded";
}

async function downloadPhoto(link: string) {
  const response = await fetchPublic(getDownloadLink(link));
  if (!response.ok) throw new PhotoError(`the site answered ${response.status}`);

  const header = response.headers.get("content-type") ?? "";
  const type = header.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!type.startsWith("image/"))
    throw new PhotoError(
      getDriveFileId(link)
        ? "Google Drive would not share it. Set it to “Anyone with the link” and make sure it is a picture"
        : "it is a web page, not a picture",
    );

  return { photo: await readPhoto(response, type), type };
}

/** Follows redirects by hand, so every stop is checked and not only the link that was pasted. */
async function fetchPublic(link: string, redirectsLeft = MAX_REDIRECTS): Promise<Response> {
  const response = await fetch(link, {
    redirect: "manual",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  const location = response.headers.get("location");
  if (response.status < 300 || response.status > 399 || !location) return response;

  const next = new URL(location, link).href;
  if (redirectsLeft === 0 || !isPublicWebLink(next))
    throw new PhotoError("it sends you somewhere that is not a public web page");

  return fetchPublic(next, redirectsLeft - 1);
}

/** A Drive share link opens a preview page, so this points at the picture itself. */
function getDownloadLink(link: string) {
  const fileId = getDriveFileId(link);

  return fileId
    ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`
    : link;
}

export function getDriveFileId(link: string) {
  const { hostname, pathname, searchParams } = new URL(link);

  return hostname !== "drive.google.com"
    ? null
    : (/^\/file\/(?:u\/\d+\/)?d\/([^/]+)/.exec(pathname)?.[1] ?? searchParams.get("id"));
}

const getFilename = (link: string) =>
  decodeURIComponent(new URL(link).pathname.split("/").filter(Boolean).pop() ?? "") || "photo";

async function importLink(client: SanityClient, link: string, isDryRun: boolean): Promise<Outcome> {
  try {
    const { photo, type } = await downloadPhoto(link);
    if (isDryRun) return { link, assetId: "dry-run" };

    const asset = await client.assets.upload("image", photo, {
      filename: getFilename(link),
      contentType: type,
    });

    return { link, assetId: asset._id };
  } catch (error) {
    console.error(`Could not import ${link}`, error);

    return { link, reason: describeError(error) };
  }
}

/** Keeps a few downloads going at once, starting the next link as soon as one finishes. */
export async function importPhotos(client: SanityClient, links: string[], isDryRun: boolean) {
  const outcomes: Outcome[] = [];
  const queue = links.entries();
  const work = async () => {
    for (const [index, link] of queue) outcomes[index] = await importLink(client, link, isDryRun);
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, work));

  return outcomes;
}

const isPrivateHost = (hostname: string) =>
  /^localhost$|\.(local|internal)$/.test(hostname.replace(/\.$/, "")) ||
  (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) &&
    /^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(hostname)) ||
  /^\[(::1?\]|::ffff:|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/.test(hostname);

export function isPublicWebLink(value: string) {
  if (!URL.canParse(value)) return false;

  const { hostname, protocol } = new URL(value);

  return (protocol === "http:" || protocol === "https:") && !isPrivateHost(hostname);
}

/** Reads the picture in pieces, so one that is too big is dropped without being downloaded whole. */
async function readPhoto(response: Response, type: string) {
  if (Number(response.headers.get("content-length")) > MAX_BYTES) throw new PhotoError(TOO_BIG);

  const reader = response.body?.getReader();
  if (!reader) throw new PhotoError("the site sent no picture");

  const chunks: BlobPart[] = [];
  let size = 0;

  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    size += chunk.value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new PhotoError(TOO_BIG);
    }
    chunks.push(chunk.value);
  }

  return new Blob(chunks, { type });
}

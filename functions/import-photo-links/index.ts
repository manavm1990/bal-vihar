import { createClient } from "@sanity/client";
import { documentEventHandler } from "@sanity/functions";
import {
  type Added,
  type Failed,
  importPhotos,
  isPublicWebLink,
  type Outcome,
} from "../shared/web-photos";

interface PhotoAlbumEvent {
  _id: string;
  _rev: string;
  pasteLinks?: string | null;
}

const apiVersion = "2025-05-08";
const MAX_LINKS = 40;

export const handler = documentEventHandler<PhotoAlbumEvent>(async ({ context, event }) => {
  const { _id, _rev, pasteLinks } = event.data;
  const client = createClient({ ...context.clientOptions, apiVersion, useCdn: false });
  const isDryRun = context.local === true;

  const { links, rejected } = parseLinks(pasteLinks ?? "");
  const outcomes = await importPhotos(client, links, isDryRun);
  const added = outcomes.filter(isAdded);
  const failed = [...rejected, ...outcomes.filter(isFailed)];
  const importReport = createReport(added.length, failed);

  console.info(importReport);
  if (isDryRun) return;

  // Fails if the gallery was edited meanwhile, rather than erasing links pasted since this run
  // began. That edit was published, so it runs the import again with the links it holds.
  const patch = client.patch(_id).ifRevisionId(_rev).unset(["pasteLinks"]).set({ importReport });
  await (added.length === 0
    ? patch
    : patch.setIfMissing({ photos: [] }).append("photos", added.map(toAlbumPhoto))
  ).commit();
});

const createReport = (addedCount: number, failed: Failed[]) =>
  [
    `${formatNow()}: ${addedCount} ${addedCount === 1 ? "photo" : "photos"} added${
      failed.length > 0 ? `, ${failed.length} skipped` : ""
    }.`,
    ...failed.map(({ link, reason }) => `Skipped ${link}: ${reason}.`),
  ].join("\n");

const formatNow = () =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Chicago",
  }).format(new Date());

const isAdded = (outcome: Outcome): outcome is Added => "assetId" in outcome;

const isFailed = (outcome: Outcome): outcome is Failed => "reason" in outcome;

/** One link per line. A line that isn't made only of links is reported once, as written. */
function parseLinks(text: string) {
  const rejected: Failed[] = [];
  const links: string[] = [];
  const lines = new Set(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  );

  for (const line of lines) {
    const words = line.split(/\s+/);

    for (const link of words.every((word) => URL.canParse(word)) ? words : [line]) {
      if (!isPublicWebLink(link)) rejected.push({ link, reason: "it is not a public web link" });
      else if (links.length < MAX_LINKS) links.push(link);
      else
        rejected.push({
          link,
          reason: `only the first ${MAX_LINKS} links are imported at once`,
        });
    }
  }

  return { links, rejected };
}

const toAlbumPhoto = ({ assetId }: Added) => ({
  _type: "albumPhoto",
  _key: crypto.randomUUID().slice(0, 12),
  asset: { _type: "reference", _ref: assetId },
});

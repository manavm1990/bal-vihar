import type { SanityClient } from "@sanity/client";
import { type Added, importPhotos, isPublicWebLink } from "../shared/web-photos";
import { createNameKey, matchPlaces, type Person, type Place, parsePeople } from "./people";
import type { Row } from "./sheet";

export interface PeopleUndo {
  kind: "adminTeam" | "classTeachers";
  previous: PreviousValue[];
}

/** A field as it was before the import. `draftValue` is set only when there was a draft. */
export interface PreviousValue {
  draftValue?: unknown;
  field: string;
  id: string;
  value: unknown;
}

export interface SavedPerson {
  [field: string]: unknown;
  name?: string;
  photo?: unknown;
}

export const draftPrefix = "drafts.";

export const createDraftId = (id: string) => `${draftPrefix}${id}`;

export function createPeople(
  type: "classTeacher" | "volunteerContact",
  people: Person[],
  current: SavedPerson[],
  assetIds: ReadonlyMap<string, string>,
) {
  const photosByName = new Map(
    current.flatMap(({ name, photo }) =>
      photo ? [[createNameKey(name ?? ""), photo] as const] : [],
    ),
  );

  return people.map(({ photoLink, ...person }) => {
    const assetId = photoLink ? assetIds.get(photoLink) : undefined;
    const photo = assetId
      ? { _type: "image", asset: { _type: "reference", _ref: assetId } }
      : photosByName.get(createNameKey(person.name));

    return {
      _type: type,
      _key: crypto.randomUUID().slice(0, 12),
      ...person,
      ...(photo ? { photo } : {}),
    };
  });
}

export const formatCount = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

async function importHeadshots(client: SanityClient, people: Person[], isDryRun: boolean) {
  const namesByLink = new Map(
    people.flatMap(({ name, photoLink }) => (photoLink ? [[photoLink, name] as const] : [])),
  );
  const links = [...namesByLink.keys()];
  const outcomes = await importPhotos(client, links.filter(isPublicWebLink), isDryRun);
  const failed = [
    ...links
      .filter((link) => !isPublicWebLink(link))
      .map((link) => ({ link, reason: `“${link}” is not a public web link` })),
    ...outcomes.filter((outcome) => "reason" in outcome),
  ];

  return {
    assetIds: new Map(
      outcomes
        .filter((outcome): outcome is Added => "assetId" in outcome)
        .map(({ assetId, link }) => [link, assetId]),
    ),
    notes: failed.map(
      ({ link, reason }) => `No new headshot for ${namesByLink.get(link)}: ${reason}.`,
    ),
  } as const;
}

/** Reads the sheet, files each person under the places it names and fetches their headshots. */
export async function readPeople({
  client,
  columns,
  isDryRun,
  places,
  rows,
}: {
  client: SanityClient;
  columns: Parameters<typeof parsePeople>[1];
  isDryRun: boolean;
  places: Place[];
  rows: Row[];
}) {
  const { notes, people, problems: rowProblems } = parsePeople(rows, columns);
  const { noun } = columns.place;
  const { matched, problems: placeProblems } = matchPlaces(people, places, noun);
  const listed = [...matched.values()].flat();
  const { assetIds, notes: photoNotes } = await importHeadshots(client, listed, isDryRun);
  const untouched = places.filter(({ id }) => !matched.has(id)).map(({ title }) => title);

  return {
    assetIds,
    details: [
      ...(matched.size > 0 && untouched.length > 0
        ? [`Not in the sheet, so left as they were: ${untouched.join(", ")}.`]
        : []),
      ...notes,
      ...photoNotes,
      ...(matched.size === 0 || placeProblems.length > 0
        ? [`The ${noun} names you can use are ${places.map(({ title }) => title).join(", ")}.`]
        : []),
    ],
    matched,
    personCount: new Set(listed.map(({ name }) => createNameKey(name))).size,
    problems: [...rowProblems, ...placeProblems].sort((a, b) => a.row - b.row),
  } as const;
}

import type { Problem } from "./calendar";
import { locateColumns, type Row, SheetError, toText } from "./sheet";

export interface Person {
  bio?: string;
  email?: string;
  name: string;
  phone?: string;
  photoLink?: string;
}

export interface PersonRow {
  person: Person;
  places: string[];
  row: number;
}

export interface Place {
  id: string;
  title: string;
}

interface SheetColumn {
  label: string;
  pattern: RegExp;
}

export const createNameKey = (name: string) => name.toLowerCase().replace(/\s+/g, " ").trim();

/** Ignores case, spaces and punctuation, so "1A" and "1-a" both find "1-A". */
const createPlaceKey = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

const formatPhone = (phone: string) =>
  /^\d{10}$/.test(phone) ? phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3") : phone;

const isEmail = (text: string) => /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(text);

const isPhone = (text: string) => /^\+?[\d ()-]*\d[\d ()-]*$/.test(text);

/** Files each person under every place their row names, in sheet order. */
export function matchPlaces(rows: PersonRow[], places: Place[], placeLabel: string) {
  const placesByKey = new Map(places.map((place) => [createPlaceKey(place.title), place]));
  const matched = new Map<string, Map<string, Person>>();
  const problems: Problem[] = [];

  for (const { person, places: names, row } of rows)
    for (const name of names) {
      const place = placesByKey.get(createPlaceKey(name));

      if (!place)
        problems.push({
          row,
          reason: `“${name}” is not the name of a ${placeLabel} on the website`,
        });
      else {
        const people = matched.get(place.id) ?? new Map<string, Person>();
        const key = createNameKey(person.name);

        if (!people.has(key)) people.set(key, person);
        matched.set(place.id, people);
      }
    }

  return {
    matched: new Map([...matched].map(([id, people]) => [id, [...people.values()]])),
    problems,
  } as const;
}

export function parsePeople(
  rows: Row[],
  {
    name: nameHeading,
    place: placeHeading,
  }: { name: SheetColumn; place: SheetColumn & { noun: string } },
) {
  const located = locateColumns(rows, [
    { pattern: placeHeading.pattern, required: true },
    { pattern: nameHeading.pattern, required: true },
    { pattern: /^e-?mail( address)?$/i },
    { pattern: /^phone( number)?$/i },
    { pattern: /^(headshot|photo)( url| link)?$/i },
    { pattern: /^bio(graphy)?$/i },
  ]);
  if (!located)
    throw new SheetError(
      `could not find the “${placeHeading.label}” and “${nameHeading.label}” columns.`,
    );

  const [
    placeColumn = -1,
    nameColumn = -1,
    emailColumn = -1,
    phoneColumn = -1,
    photoColumn = -1,
    bioColumn = -1,
  ] = located.columns;
  const notes: string[] = [];
  const people: PersonRow[] = [];
  const problems: Problem[] = [];

  for (const [offset, cells] of rows.slice(located.start + 1).entries()) {
    const row = located.start + offset + 2;
    const name = toText(cells[nameColumn]);
    const places = splitPlaces(cells[placeColumn]);
    if (!name && places.length === 0) continue;

    if (!name) problems.push({ row, reason: "it has no name" });
    else if (places.length === 0)
      problems.push({ row, reason: `it has no ${placeHeading.label.toLowerCase()}` });
    else {
      const bio = toParagraphs(cells[bioColumn]);
      const email = toText(cells[emailColumn]);
      const phone = formatPhone(toText(cells[phoneColumn]));
      const photoLink = toText(cells[photoColumn]);

      if (email && !isEmail(email))
        notes.push(`Row ${row}: “${email}” is not an email address, so it was left out.`);
      if (phone && !isPhone(phone))
        notes.push(`Row ${row}: “${phone}” is not a phone number, so it was left out.`);

      people.push({
        person: {
          ...(bio ? { bio } : {}),
          ...(isEmail(email) ? { email } : {}),
          name,
          ...(isPhone(phone) ? { phone } : {}),
          ...(photoLink ? { photoLink } : {}),
        },
        places,
        row,
      });
    }
  }

  return { notes, people, problems } as const;
}

const splitPlaces = (cell: unknown) =>
  (typeof cell === "string" ? cell : toText(cell))
    .split(/[,;\n]/)
    .map(toText)
    .filter(Boolean);

const toParagraphs = (cell: unknown) =>
  typeof cell === "string" ? cell.replace(/\r\n?/g, "\n").trim() : toText(cell);

import type { SanityClient } from "@sanity/client";
import { type Added, importPhotos, isPublicWebLink } from "../shared/web-photos";
import type { Problem } from "./calendar";
import { createNameKey, matchPlaces, type Person, parsePeople } from "./people";
import { type Row, SheetError } from "./sheet";

interface ClassDocument {
  _id: string;
  teachers: ClassTeacher[] | null;
  title: string | null;
}

interface ClassTeacher {
  [field: string]: unknown;
  name?: string;
  photo?: unknown;
}

/** A field as it was before the import. `draftValue` is set only when there was a draft. */
interface PreviousValue {
  draftValue?: unknown;
  field: string;
  id: string;
  value: unknown;
}

export interface ClassTeachersUndo {
  kind: "classTeachers";
  previous: PreviousValue[];
}

interface FacultyDocument {
  _id: string;
  schoolYear: string | null;
}

const COLUMNS = {
  name: { label: "Teacher", pattern: /^(teacher|name|teacher name)$/i },
  place: { label: "Class", pattern: /^class(es)?$/i },
};
const CLASSES_QUERY = `*[_type == "classPage" && !(_id in path("versions.**"))] | order(sortOrder asc){
  _id,
  title,
  teachers
}`;
const FACULTY_QUERY = '*[_id in ["teachingFaculty", "drafts.teachingFaculty"]]{_id, schoolYear}';
const draftPrefix = "drafts.";
const facultyId = "teachingFaculty";

const createDraftId = (id: string) => `${draftPrefix}${id}`;

function createTeachers(
  people: Person[],
  current: ClassTeacher[],
  assetIds: ReadonlyMap<string, string>,
) {
  const photosByName = new Map(
    current.map(({ name, photo }) => [createNameKey(name ?? ""), photo]),
  );

  return people.map(({ photoLink, ...person }) => {
    const assetId = photoLink ? assetIds.get(photoLink) : undefined;
    const photo = assetId
      ? { _type: "image", asset: { _type: "reference", _ref: assetId } }
      : photosByName.get(createNameKey(person.name));

    return {
      _type: "classTeacher",
      _key: crypto.randomUUID().slice(0, 12),
      ...person,
      ...(photo ? { photo } : {}),
    };
  });
}

const formatCount = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export async function importClassTeachers(
  client: SanityClient,
  rows: Row[],
  schoolYear: string | null | undefined,
  isDryRun: boolean,
) {
  if (!schoolYear) throw new SheetError("pick the school year, then publish again.");

  const { notes, people, problems: rowProblems } = parsePeople(rows, COLUMNS);
  const [documents, faculty] = await Promise.all([
    client.fetch<ClassDocument[]>(CLASSES_QUERY, {}, { perspective: "raw" }),
    client.fetch<FacultyDocument[]>(FACULTY_QUERY, {}, { perspective: "raw" }),
  ]);
  const classes = documents.filter(({ _id }) => !_id.startsWith(draftPrefix));
  const places = classes.flatMap(({ _id, title }) => (title ? [{ id: _id, title }] : []));
  const { matched, problems: classProblems } = matchPlaces(people, places, "class");
  const problems: Problem[] = [...rowProblems, ...classProblems].sort((a, b) => a.row - b.row);
  const classNames = `Class names you can use: ${places.map(({ title }) => title).join(", ")}.`;
  const hints = classProblems.length > 0 ? [classNames] : [];

  if (matched.size === 0)
    return {
      summary: "Nothing was imported: no row has both a teacher and a class on the website.",
      details: [classNames],
      problems,
    } as const;

  const { assetIds, notes: photoNotes } = await importHeadshots(
    client,
    [...matched.values()].flat(),
    isDryRun,
  );
  const { patches, previous } = planTeacherUpdate({
    assetIds,
    documents,
    faculty,
    matched,
    schoolYear,
  });

  if (!isDryRun)
    await patches
      .reduce(
        (transaction, { id, set }) => transaction.patch(id, { set }),
        client.transaction().createIfNotExists({ _id: facultyId, _type: "teachingFaculty" }),
      )
      .commit();

  const untouched = places.filter(({ id }) => !matched.has(id)).map(({ title }) => title);
  const teacherCount = new Set([...matched.values()].flat().map(({ name }) => createNameKey(name)))
    .size;
  const undo: ClassTeachersUndo = { kind: "classTeachers", previous };

  return {
    summary: `${formatCount(teacherCount, "teacher", "teachers")} listed in ${formatCount(matched.size, "class", "classes")} for ${schoolYear}. Click “Undo last upload” to put the old lists back.`,
    details: [
      ...(untouched.length > 0
        ? [`Not in the sheet, so left as they were: ${untouched.join(", ")}.`]
        : []),
      ...notes,
      ...photoNotes,
      ...hints,
    ],
    problems,
    undo,
  } as const;
}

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

/** Edits waiting for Publish get the new list too, or publishing them would bring the old one back. */
export function planTeacherUpdate({
  assetIds,
  documents,
  faculty,
  matched,
  schoolYear,
}: {
  assetIds: ReadonlyMap<string, string>;
  documents: ClassDocument[];
  faculty: FacultyDocument[];
  matched: ReadonlyMap<string, Person[]>;
  schoolYear: string;
}) {
  const documentsById = new Map(documents.map((document) => [document._id, document]));
  const facultyDraft = faculty.find(({ _id }) => _id === createDraftId(facultyId));
  const patches: { id: string; set: Record<string, unknown> }[] = [
    { id: facultyId, set: { schoolYear } },
    ...(facultyDraft ? [{ id: facultyDraft._id, set: { schoolYear } }] : []),
  ];
  const previous: PreviousValue[] = [
    {
      id: facultyId,
      field: "schoolYear",
      value: faculty.find(({ _id }) => _id === facultyId)?.schoolYear ?? null,
      ...(facultyDraft ? { draftValue: facultyDraft.schoolYear } : {}),
    },
  ];

  for (const [id, people] of matched) {
    const current = documentsById.get(id)?.teachers ?? null;
    const draft = documentsById.get(createDraftId(id));
    const teachers = createTeachers(
      people,
      [...(current ?? []), ...(draft?.teachers ?? [])],
      assetIds,
    );

    patches.push({ id, set: { teachers } });
    if (draft) patches.push({ id: draft._id, set: { teachers } });
    previous.push({
      id,
      field: "teachers",
      value: current,
      ...(draft ? { draftValue: draft.teachers } : {}),
    });
  }

  return { patches, previous } as const;
}

import type { SanityClient } from "@sanity/client";
import type { Person } from "./people";
import {
  createDraftId,
  createPeople,
  draftPrefix,
  formatCount,
  type PreviousValue,
  readPeople,
  type SavedPerson,
} from "./people-import";
import { type Row, SheetError } from "./sheet";

interface ClassDocument {
  _id: string;
  teachers: SavedPerson[] | null;
  title: string | null;
}

interface FacultyDocument {
  _id: string;
  schoolYear: string | null;
}

const COLUMNS = {
  name: { label: "Teacher", pattern: /^(teacher|name|teacher name)$/i },
  place: { label: "Class", noun: "class", pattern: /^class(es)?$/i },
};
const CLASSES_QUERY = `*[_type == "classPage" && !(_id in path("versions.**"))] | order(sortOrder asc){
  _id,
  title,
  teachers
}`;
const FACULTY_QUERY = '*[_id in ["teachingFaculty", "drafts.teachingFaculty"]]{_id, schoolYear}';
const facultyId = "teachingFaculty";

export async function importClassTeachers(
  client: SanityClient,
  rows: Row[],
  schoolYear: string | null | undefined,
  isDryRun: boolean,
) {
  if (!schoolYear) throw new SheetError("pick the school year, then publish again.");

  const [documents, faculty] = await Promise.all([
    client.fetch<ClassDocument[]>(CLASSES_QUERY, {}, { perspective: "raw" }),
    client.fetch<FacultyDocument[]>(FACULTY_QUERY, {}, { perspective: "raw" }),
  ]);
  const classes = documents.filter(({ _id }) => !_id.startsWith(draftPrefix));
  const places = classes.flatMap(({ _id, title }) => (title ? [{ id: _id, title }] : []));
  const { assetIds, details, matched, personCount, problems } = await readPeople({
    client,
    columns: COLUMNS,
    isDryRun,
    places,
    rows,
  });

  if (matched.size === 0)
    return {
      summary: "Nothing was imported: no row has both a teacher and a class on the website.",
      details,
      problems,
    } as const;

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

  return {
    summary: `${formatCount(personCount, "teacher", "teachers")} listed in ${formatCount(matched.size, "class", "classes")} for ${schoolYear}. Click “Undo last upload” to put the old lists back.`,
    details,
    problems,
    undo: { kind: "classTeachers", previous },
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
    const teachers = createPeople(
      "classTeacher",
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

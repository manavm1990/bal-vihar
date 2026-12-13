import type { TEACHING_FACULTY_QUERY_RESULT } from "sanity.types";
import { cleanText, type DirectoryPerson, getContactLinks, sortDirectory } from "./directory";

type Credit =
  | { kind: "assistant"; person: DirectoryPerson; label: string; level: string }
  | { kind: "coordinator" | "teacher" | "team"; person: DirectoryPerson; label: string };

export type FacultyAssistant = ReturnType<typeof createAssistants>[number];
export type FacultyClass = ReturnType<typeof createClasses>[number];
export type FacultyProgram = ReturnType<typeof createPrograms>[number];
type SanityAssistant = NonNullable<SanityProgram["assistants"]>[number];
type SanityClass = TEACHING_FACULTY_QUERY_RESULT["classes"][number];
type SanityFaculty = NonNullable<TEACHING_FACULTY_QUERY_RESULT["faculty"]>;
type SanityPerson = NonNullable<SanityProgram["team"]>[number];
type SanityProgram = NonNullable<SanityFaculty["programs"]>[number];
type SanityTeacher = NonNullable<SanityClass["teachers"]>[number];
export type TeachingFacultyView = ReturnType<typeof getTeachingFacultyView>;

function buildDirectory(classes: FacultyClass[], programs: FacultyProgram[]) {
  const credits = getCredits(classes, programs);
  const creditsById = Map.groupBy(credits, ({ person }) => person.id);
  // Reversed so the first credit's contact details win, as Map keeps the last duplicate.
  const people = new Map(credits.toReversed().map(({ person }) => [person.id, person]));

  return sortDirectory(
    [...people.values()].map(({ id, name, email, phone }) => ({
      id,
      name,
      email,
      phone,
      roles: getRoles(creditsById.get(id) ?? []),
    })),
  );
}

export function createAssistants(list: SanityAssistant[] | null | undefined) {
  return (list ?? []).flatMap((assistant) => {
    const name = cleanText(assistant.name);

    return name
      ? ([{ key: assistant._key, name, level: cleanText(assistant.level) }] as const)
      : [];
  });
}

function createClasses(list: SanityClass[] | undefined) {
  return (list ?? []).flatMap((item) => {
    const name = cleanText(item.title);

    return name
      ? ([
          {
            key: item._id,
            name,
            group: cleanText(item.group),
            href: `/education/classes/${cleanText(item.slug)}`,
            teachers: createTeachers(item.teachers),
            assistants: createAssistants(item.assistants),
          },
        ] as const)
      : [];
  });
}

function createPeople(list: SanityPerson[] | null | undefined) {
  return (list ?? []).flatMap((person) => createPerson(person) ?? []);
}

function createPerson(person: SanityPerson | null) {
  const name = cleanText(person?.name);

  return !person || !name
    ? null
    : ({
        id: name.toLowerCase(),
        name,
        ...getContactLinks(person.email, person.phone),
      } as const);
}

function createPrograms(list: SanityFaculty["programs"] | undefined) {
  return (list ?? []).flatMap((program) => {
    const name = cleanText(program.name);

    return name
      ? ([
          {
            key: program._key,
            name,
            coordinators: createPeople(program.coordinators),
            team: createPeople(program.team),
            assistants: createAssistants(program.assistants),
          },
        ] as const)
      : [];
  });
}

export const createTeachers = (list: SanityTeacher[] | null | undefined) =>
  (list ?? []).flatMap((teacher) => {
    const person = createPerson(teacher);

    return person
      ? ([
          {
            ...person,
            bio: cleanText(teacher.bio),
            photo: teacher.photo?.asset ? teacher.photo : null,
          },
        ] as const)
      : [];
  });

const getAssistantCredits = (assistants: FacultyAssistant[], label: string): Credit[] =>
  assistants.map(({ name, level }) => ({
    kind: "assistant",
    person: { id: `assistant:${name.toLowerCase()}`, name, email: null, phone: null },
    label,
    level,
  }));

const getCredits = (classes: FacultyClass[], programs: FacultyProgram[]): Credit[] => [
  ...programs.flatMap((program): Credit[] => [
    ...program.coordinators.map((person) => ({
      kind: "coordinator" as const,
      person,
      label: program.name,
    })),
    ...program.team.map((person) => ({ kind: "team" as const, person, label: program.name })),
    ...getAssistantCredits(program.assistants, program.name),
  ]),
  ...classes.flatMap((item): Credit[] => [
    ...item.teachers.map((person) => ({ kind: "teacher" as const, person, label: item.name })),
    ...getAssistantCredits(item.assistants, item.name),
  ]),
];

function getRoles(credits: Credit[]) {
  const ofKind = <K extends Credit["kind"]>(kind: K) =>
    credits.filter((credit): credit is Credit & { kind: K } => credit.kind === kind);
  const classes = ofKind("teacher").map(({ label }) => label);
  const assistants = ofKind("assistant");
  const assistantLabels = [...new Set(assistants.map(({ label }) => label))];

  return [
    ...ofKind("coordinator").map(({ label }) => `Coordinator · ${label}`),
    ...(classes.length > 0 ? [`Teacher · ${classes.join(", ")}`] : []),
    ...ofKind("team").map(({ label }) => `${label} team`),
    ...(assistants.length > 0
      ? [`${assistants.at(-1)?.level} assistant · ${assistantLabels.join(", ")}`]
      : []),
  ];
}

export function getTeachingFacultyView(data: TEACHING_FACULTY_QUERY_RESULT | null | undefined) {
  const classes = createClasses(data?.classes);
  const programs = createPrograms(data?.faculty?.programs);

  return {
    schoolYear: cleanText(data?.faculty?.schoolYear) || null,
    classes,
    programs,
    directory: buildDirectory(classes, programs),
  } as const;
}

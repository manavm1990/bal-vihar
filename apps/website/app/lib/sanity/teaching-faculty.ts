import type { TEACHING_FACULTY_QUERY_RESULT } from "sanity.types";
import { cleanText, type DirectoryPerson, getContactLinks, sortDirectory } from "./directory";

type Credit =
  | { kind: "assistant"; person: DirectoryPerson; label: string; level: string }
  | { kind: "coordinator" | "team"; person: DirectoryPerson; label: string }
  | { kind: "subject"; person: DirectoryPerson; label: string; subject: string };

export type FacultyAssistant = ReturnType<typeof createAssistants>[number];
export type FacultyGroup = ReturnType<typeof createGroups>[number];
export type FacultyProgram = ReturnType<typeof createPrograms>[number];
export type FacultyTeam = FacultyGroup["teams"][number];
type SanityAssistant = NonNullable<SanityProgram["assistants"]>[number];
type SanityFaculty = NonNullable<TEACHING_FACULTY_QUERY_RESULT>;
type SanityPerson = NonNullable<SanityProgram["team"]>[number];
type SanityProgram = NonNullable<SanityFaculty["programs"]>[number];
export type TeachingFacultyView = ReturnType<typeof getTeachingFacultyView>;

function buildDirectory(groups: FacultyGroup[], programs: FacultyProgram[]) {
  const credits = getCredits(groups, programs);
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

function createAssistants(list: SanityAssistant[] | null | undefined) {
  return (list ?? []).flatMap((assistant) => {
    const name = cleanText(assistant.name);

    return name
      ? ([{ key: assistant._key, name, level: cleanText(assistant.level) }] as const)
      : [];
  });
}

function createGroups(list: SanityFaculty["groups"] | undefined) {
  return (list ?? []).flatMap((group) => {
    const name = cleanText(group.name);
    if (!name) return [];

    const teams = (group.teams ?? []).flatMap((team) => {
      const subject = cleanText(team.subject);
      if (!subject) return [];

      return [
        {
          key: team._key,
          subject,
          section: cleanText(team.section) || null,
          teachers: (team.teachers ?? []).flatMap(
            (slot) => createPerson(slot, slot.isBackup === true) ?? [],
          ),
          assistants: createAssistants(team.assistants),
        },
      ] as const;
    });

    return [
      { key: group._key, name, kind: group.kind === "youth" ? "youth" : "balVihar", teams },
    ] as const;
  });
}

function createPeople(list: SanityPerson[] | null | undefined) {
  return (list ?? []).flatMap((person) => createPerson(person) ?? []);
}

function createPerson(person: SanityPerson | null, isBackup = false) {
  const name = cleanText(person?.name);

  return !person || !name
    ? null
    : ({
        id: name.toLowerCase(),
        name,
        isBackup,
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

const formatSubject = (subject: string) => (subject === "Teachers" ? "Youth" : subject);

const getAssistantCredits = (assistants: FacultyAssistant[], label: string): Credit[] =>
  assistants.map(({ name, level }) => ({
    kind: "assistant",
    person: { id: `assistant:${name.toLowerCase()}`, name, email: null, phone: null },
    label,
    level,
  }));

const getCredits = (groups: FacultyGroup[], programs: FacultyProgram[]): Credit[] => [
  ...programs.flatMap((program): Credit[] => [
    ...program.coordinators.map((person) => ({
      kind: "coordinator" as const,
      person,
      label: program.name,
    })),
    ...program.team.map((person) => ({ kind: "team" as const, person, label: program.name })),
    ...getAssistantCredits(program.assistants, program.name),
  ]),
  ...groups.flatMap((group) =>
    group.teams.flatMap((team): Credit[] => {
      const subject = formatSubject(team.subject);

      return [
        ...team.teachers.map((person) => ({
          kind: "subject" as const,
          person,
          subject,
          label: person.isBackup ? `${group.name} (backup)` : group.name,
        })),
        ...getAssistantCredits(team.assistants, `${subject} ${group.name}`),
      ];
    }),
  ),
];

function getRoles(credits: Credit[]) {
  const ofKind = <K extends Credit["kind"]>(kind: K) =>
    credits.filter((credit): credit is Extract<Credit, { kind: K }> => credit.kind === kind);
  const subjects = Map.groupBy(ofKind("subject"), ({ subject }) => subject);
  const assistants = ofKind("assistant");
  const assistantLabels = [...new Set(assistants.map(({ label }) => label))];

  return [
    ...ofKind("coordinator").map(({ label }) => `Coordinator · ${label}`),
    ...[...subjects].map(
      ([subject, list]) => `${subject} ${list.map(({ label }) => label).join(", ")}`,
    ),
    ...ofKind("team").map(({ label }) => `${label} team`),
    ...(assistants.length > 0
      ? [`${assistants.at(-1)?.level} assistant · ${assistantLabels.join(", ")}`]
      : []),
  ];
}

export function getTeachingFacultyView(data: TEACHING_FACULTY_QUERY_RESULT | null | undefined) {
  const groups = createGroups(data?.groups);
  const programs = createPrograms(data?.programs);

  return {
    schoolYear: cleanText(data?.schoolYear) || null,
    groups,
    programs,
    directory: buildDirectory(groups, programs),
  } as const;
}

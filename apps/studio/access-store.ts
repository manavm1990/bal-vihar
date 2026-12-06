import { isStudioRole } from "@bv/schemas";
import type { SanityClient } from "sanity";
import type { Person } from "./roles";

type AccessRow = {
  id: string | null;
  name: string | null;
  role: string | null;
  classes: (string | null)[] | null;
};

const people = new Map<string, Person>();
let loading: Promise<void> | undefined;

export const getPeople = () => people;

export function loadPeople(client: SanityClient) {
  loading ??= client
    .fetch<AccessRow[] | null>(
      `*[_id == "studioAccess"][0].people[]{
        "id": member.id,
        "name": member.name,
        role,
        "classes": classes[]->slug.current
      }`,
      {},
      { perspective: "published" },
    )
    .then((rows) => {
      for (const [id, person] of parsePeople(rows)) people.set(id, person);
    })
    .catch((error: unknown) => console.error("Could not load Who sees what", error));

  return loading;
}

export function parsePeople(rows: AccessRow[] | null) {
  const entries = (rows ?? []).flatMap(({ id, name, role, classes }) => {
    if (!id || !isStudioRole(role)) return [];

    const teacherClasses =
      role === "teacher" ? classes?.filter((slug) => slug !== null) : undefined;

    return [[id, { classes: teacherClasses, name: name ?? undefined, role }]] as const;
  });

  return new Map<string, Person>(entries);
}

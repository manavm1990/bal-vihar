import type { StegaBranded } from "@sanity/client/stega";
import type { VOLUNTEER_ROSTER_QUERY_RESULT } from "sanity.types";
import { cleanText, compareNames, type DirectoryEntry, sortDirectory } from "./directory";

export type ActivityVolunteers = ReturnType<typeof createActivities>[number];
type SanityRoster = StegaBranded<VOLUNTEER_ROSTER_QUERY_RESULT>;
export type VolunteerRosterData = ReturnType<typeof getVolunteerRosterData>;

function buildDirectory(activities: ActivityVolunteers[]) {
  const people = new Map<string, DirectoryEntry>();

  /**
   * Imperative > Declarative -
   * it's about accumulating into a keyed structure with
   * first-wins and dedupe rules.
   */
  for (const activity of activities) {
    for (const name of activity.volunteers) {
      const id = name.toLowerCase();
      const person = people.get(id) ?? { id, name, email: null, phone: null, roles: [] };
      if (!person.roles.includes(activity.name)) person.roles.push(activity.name);
      people.set(id, person);
    }
  }

  return sortDirectory([...people.values()]);
}

function createActivities(list: NonNullable<SanityRoster>["activities"] | undefined) {
  return (list ?? []).flatMap((activity) => {
    const name = cleanText(activity.name);
    if (!name) return [];

    const volunteers = new Set((activity.volunteers ?? []).map(cleanText).filter(Boolean));

    return [{ key: activity._key, name, volunteers: [...volunteers].sort(compareNames) }] as const;
  });
}

export function getVolunteerRosterData(data: SanityRoster | undefined) {
  const activities = createActivities(data?.activities);

  return {
    schoolYear: cleanText(data?.schoolYear) || null,
    byActivity: activities,
    byPerson: buildDirectory(activities),
  } as const;
}

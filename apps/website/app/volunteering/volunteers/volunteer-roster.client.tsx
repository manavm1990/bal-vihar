"use client";

import Directory from "@components/directory";
import OptionPicker from "@components/option-picker.client";
import SectionNav from "@components/section-nav";
import { H3, MutedP, Ul } from "@components/ui/typography";
import type { ActivityVolunteers, VolunteerRosterData } from "@lib/sanity/volunteer-roster";

interface VolunteerRosterProps {
  roster: VolunteerRosterData;
}

export default function VolunteerRoster({ roster }: VolunteerRosterProps) {
  const { byActivity, byPerson } = roster;
  const links = [
    ...(byActivity.length > 0 ? [{ href: "#by-event", title: "By event" }] : []),
    ...(byPerson.length > 0 ? [{ href: "#everyone", title: "Everyone, A to Z" }] : []),
  ] as const;

  return (
    <div className="space-y-10">
      <SectionNav label="On this page" links={links} />
      {byActivity.length > 0 && <ActivityPicker activities={byActivity} />}
      {byPerson.length > 0 && <Directory entries={byPerson} />}
    </div>
  );
}

interface ActivityPickerProps {
  activities: ActivityVolunteers[];
}

function ActivityPicker({ activities }: ActivityPickerProps) {
  return (
    <OptionPicker
      id="by-event"
      title="By event"
      groups={[{ legend: "Event or team", options: activities }]}
    >
      {(activity) => (
        <>
          <H3 size="sm">{activity.name}</H3>
          {activity.volunteers.length === 0 ? (
            <MutedP>No one is listed for this yet.</MutedP>
          ) : (
            <>
              <MutedP>
                {activity.volunteers.length}{" "}
                {activity.volunteers.length === 1 ? "volunteer" : "volunteers"}
              </MutedP>
              <Ul variant="unstyled" className="grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {activity.volunteers.map((name) => (
                  <li key={name} className="min-w-0">
                    {name}
                  </li>
                ))}
              </Ul>
            </>
          )}
        </>
      )}
    </OptionPicker>
  );
}

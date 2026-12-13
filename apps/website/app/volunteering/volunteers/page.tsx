import Article from "@components/article";
import { MutedP } from "@components/ui/typography";
import { BASE_TITLE } from "@lib/constants";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { VOLUNTEER_ROSTER_QUERY } from "@lib/sanity/queries";
import { getVolunteerRosterData } from "@lib/sanity/volunteer-roster";
import type { Metadata } from "next";
import VolunteerRoster from "./volunteer-roster.client";

const pageTitle = "Our Volunteers";

export const metadata: Metadata = {
  title: `${BASE_TITLE} | ${pageTitle}`,
  description:
    "Thank you to the volunteers who helped run Bal Vihar's events, classes and administration, listed by event and A to Z.",
};

export default async function VolunteersPage() {
  const result = await fetchSanityOrNull(VOLUNTEER_ROSTER_QUERY, "the event volunteers");
  const roster = getVolunteerRosterData(result?.data);

  return (
    <Article title={pageTitle} subtitle={roster.schoolYear ?? undefined} className="md:columns-1">
      {roster.byActivity.length === 0 ? (
        <MutedP>Coming soon.</MutedP>
      ) : (
        <VolunteerRoster roster={roster} />
      )}
    </Article>
  );
}

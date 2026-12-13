import Article from "@components/article";
import { MutedP } from "@components/ui/typography";
import { BASE_TITLE } from "@lib/constants";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { TEACHING_FACULTY_QUERY } from "@lib/sanity/queries";
import { getTeachingFacultyView } from "@lib/sanity/teaching-faculty";
import { stegaClean } from "@sanity/client/stega";
import type { Metadata } from "next";
import TeachingFaculty from "./teaching-faculty.client";

const TITLE = "Teaching Faculty";

export const metadata: Metadata = {
  title: `${BASE_TITLE} | ${TITLE}`,
  description:
    "Who teaches each Bal Vihar class, with bhajan, yoga and art teachers, youth assistants and program coordinators.",
};

export default async function TeachingFacultyPage() {
  const result = await fetchSanityOrNull(TEACHING_FACULTY_QUERY, "the teaching faculty");
  // defineLive brands string literals as StegaString; strip before TypeGen unions / kind checks.
  const view = getTeachingFacultyView(result?.data == null ? null : stegaClean(result.data));
  const isEmpty = view.classes.length === 0 && view.programs.length === 0;

  return (
    <Article title={TITLE} subtitle={view.schoolYear ?? undefined}>
      {isEmpty ? <MutedP>Coming soon.</MutedP> : <TeachingFaculty view={view} />}
    </Article>
  );
}

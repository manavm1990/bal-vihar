import SectionNav from "@components/section-nav";
import StaticContentPage from "@components/static-content-page";
import {
  createStaticPageMetadata,
  type StaticPageContent,
  staticPages,
} from "@lib/static-page-content";
import type { Metadata } from "next";

const sectionLinks = [
  { href: "#groups-k-7", title: "Groups K–7" },
  { href: "#youth-group", title: "Youth Group" },
] as const;

const demoteHeadings = (content: string) => content.replace(/^(#{2,4})(\s)/gm, "#$1$2");

const page: StaticPageContent = {
  title: "Curriculum",
  description:
    "Objectives, methodology and assessment for Groups K–7, and the Youth Group (Y1–Y5) program.",
  content: [
    "## Groups K–7",
    demoteHeadings(staticPages.curriculumK7.content),
    "## Youth Group",
    "*Levels Y1–Y5*",
    demoteHeadings(staticPages.curriculumYouthGroup.content),
  ].join("\n\n"),
};

export const metadata: Metadata = createStaticPageMetadata(page);

export default function EducationCurriculumPage() {
  return (
    <StaticContentPage
      page={page}
      photoPath="/education/curriculum-k-7"
      intro={<SectionNav label="On this page" links={sectionLinks} />}
    />
  );
}

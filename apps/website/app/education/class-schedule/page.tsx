import SectionNav from "@components/section-nav";
import StaticContentPage from "@components/static-content-page";
import { createStaticPageMetadata, staticPages } from "@lib/static-page-content";
import type { Metadata } from "next";
import SchedulePicker from "./schedule-picker.client";

const page = staticPages.classSchedule;

const sectionLinks = [
  { href: "#k7-schedule", title: "Groups K–7" },
  { href: "#where-to-go", title: "Where to go" },
  { href: "#youth-group", title: "Youth Group" },
] as const;

export const metadata: Metadata = createStaticPageMetadata(page);

export default function EducationClassSchedulePage() {
  return (
    <StaticContentPage
      page={page}
      intro={
        <>
          <SectionNav label="On this page" links={sectionLinks} />
          <SchedulePicker />
        </>
      }
    />
  );
}

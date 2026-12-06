import PolicySection from "@components/policy-section";
import SectionNav from "@components/section-nav";
import { H1, LeadP, MutedP } from "@components/ui/typography";
import { PAGE_DESCRIPTIONS } from "@lib/page-descriptions";
import { fetchSanityOrNull } from "@lib/sanity/fetch";
import { getPolicies } from "@lib/sanity/policies";
import { POLICIES_QUERY } from "@lib/sanity/queries";
import type { Metadata } from "next";
import { aboutUsTitle } from "../constants";

const pageTitle = "Policies & Procedures 📜";

export const metadata: Metadata = {
  title: `${aboutUsTitle} | ${pageTitle}`,
  description: PAGE_DESCRIPTIONS.policies,
};

export default async function PoliciesProceduresPage() {
  const result = await fetchSanityOrNull(POLICIES_QUERY, "the policies");
  const { intro, sections } = getPolicies(result?.data ?? null);

  return (
    <div className="space-y-8 [&_h5]:mt-2 [&_ul]:my-2">
      <H1>{pageTitle}</H1>

      {intro && <LeadP>{intro}</LeadP>}

      {sections.length === 0 && (
        <MutedP>The policies are being updated. Please check back soon.</MutedP>
      )}

      <SectionNav
        label="Policy sections"
        links={sections.map((section) => ({ href: `#${section.slug}`, title: section.title }))}
      />

      {sections.map((section, index) => (
        <PolicySection key={section.key} number={index + 1} section={section} />
      ))}
    </div>
  );
}

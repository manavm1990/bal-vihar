import { stegaClean } from "@sanity/client/stega";
import type { POLICIES_QUERY_RESULT } from "sanity.types";
import { parseBody, type RichTextValue } from "./portable-text";

interface PolicyCTA {
  text: string | null;
  label: string;
  href: string;
}

interface PolicyItemView {
  key: string;
  title: string;
  body: RichTextValue;
}

export interface PolicySectionView {
  key: string;
  slug: string;
  title: string;
  intro: RichTextValue;
  callToAction: PolicyCTA | null;
  items: PolicyItemView[];
}

interface PoliciesView {
  intro: string;
  sections: PolicySectionView[];
}

function createPolicies(data: NonNullable<POLICIES_QUERY_RESULT>): PoliciesView {
  const sections = (data.sections ?? []).flatMap((section): PolicySectionView[] => {
    const slug = section.slug ? stegaClean(section.slug) : "";
    if (!section.title || !slug) return [];

    const cta = section.callToAction;

    return [
      {
        key: section._key,
        slug,
        title: section.title,
        intro: parseBody(section.intro),
        callToAction:
          cta?.label && cta.href
            ? { text: cta.text ?? null, label: cta.label, href: stegaClean(cta.href) }
            : null,
        items: (section.items ?? []).flatMap((item): PolicyItemView[] =>
          item.title ? [{ key: item._key, title: item.title, body: parseBody(item.body) }] : [],
        ),
      },
    ] as const;
  });

  return { intro: data.intro ?? "", sections } as const;
}

export const getPolicies = (data: POLICIES_QUERY_RESULT) =>
  data ? createPolicies(data) : { intro: "", sections: [] };

export function getPolicySection(data: POLICIES_QUERY_RESULT, slug: string) {
  const { sections } = getPolicies(data);
  const index = sections.findIndex((section) => section.slug === slug);
  const section = sections[index];

  return section ? ({ number: index + 1, section } as const) : null;
}

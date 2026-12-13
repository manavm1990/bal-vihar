import type { FAQS_QUERY_RESULT } from "sanity.types";

export interface ContactReasonView {
  label: string;
  value: string;
}

export const OTHER_CONTACT_REASON = { label: "Something else", value: "other" } as const;

export const getContactReasons = (data: FAQS_QUERY_RESULT | undefined): ContactReasonView[] => [
  ...(data?.contactReasons ?? []).flatMap((reason) =>
    reason.label ? [{ label: reason.label, value: reason._key }] : [],
  ),
  OTHER_CONTACT_REASON,
];

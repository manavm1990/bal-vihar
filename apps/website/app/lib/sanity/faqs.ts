import type { FAQS_QUERY_RESULT } from "sanity.types";
import { parseBody } from "./portable-text";

export type FaqItemView = ReturnType<typeof getFaqs>[number];

export const getFaqs = (data: FAQS_QUERY_RESULT | undefined) =>
  (data?.items ?? []).flatMap((item) =>
    item.question
      ? ([{ key: item._key, question: item.question, answer: parseBody(item.answer) }] as const)
      : [],
  );

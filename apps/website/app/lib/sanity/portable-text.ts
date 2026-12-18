import type { PortableText } from "next-sanity";
import type { ComponentProps } from "react";

export type RichTextValue = ComponentProps<typeof PortableText>["value"];

/**
 * @returns All the plain text inside a Portable Text value, joined by spaces.
 */
export function extractText(value: unknown): string {
  if (Array.isArray(value)) return value.map(extractText).join(" ");
  if (!isRecord(value)) return "";

  const text = value["text"];

  return [typeof text === "string" ? text : "", extractText(value["children"])]
    .filter(Boolean)
    .join(" ");
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const parseBody = (value: RichTextValue | null) => value ?? [];

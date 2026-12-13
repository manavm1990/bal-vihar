import { UploadIcon } from "@sanity/icons/Upload";
import { createElement, Fragment } from "react";
import { defineField, defineType, type FileInputProps, useFormValue } from "sanity";
import { getCurrentSchoolYear, SCHOOL_YEARS } from "../school-years";

const IMPORT_KINDS = [
  { title: "Administrative Team", value: "adminTeam" },
  { title: "Calendar", value: "calendar" },
  { title: "Class teachers", value: "classTeachers" },
  { title: "Event volunteers", value: "volunteerRoster" },
] as const;

const INSTRUCTIONS = {
  adminTeam: {
    effect: [
      "This upload replaces the members of every team in the sheet.",
      "Teams that are not in the sheet stay as they are. Everything in the sheet becomes public, so leave out any email or phone that is not approved for the website.",
    ],
    headings:
      "The first row must be headings. “Name” and “Role” are needed; “Email”, “Phone”, “Headshot URL” and “Bio” are optional. Use one row per person. Role is the team, written as the website does, such as Finance or Executive Committee. For two teams, put a comma between them.",
  },
  calendar: {
    effect: [
      "This upload only adds events.",
      "Fixing a name or date in the sheet adds a second event, so the Result lists those to check and delete.",
    ],
    headings:
      "The first row must be headings. “Date” and “Name” are needed; “Time”, “Where”, “Kind”, “Notes” and “Highlight” are optional.",
  },
  classTeachers: {
    effect: [
      "This upload replaces the teachers of every class in the sheet.",
      "Classes that are not in the sheet stay as they are. Everything in the sheet becomes public, so leave out any email or phone that is not approved for the website.",
    ],
    headings:
      "The first row must be headings. “Class” and “Teacher” are needed; “Email”, “Phone”, “Headshot URL” and “Bio” are optional. Use one row per teacher, and write the class as the website does, such as 3-A or Bhajan. For two classes, put a comma between them.",
  },
  volunteerRoster: {
    effect: ["This upload replaces the whole list,", "including changes typed in by hand."],
    headings:
      "The first row must be headings: “Volunteer name” and “Events” (several events separated by commas).",
  },
} as const satisfies Record<
  (typeof IMPORT_KINDS)[number]["value"],
  { effect: readonly [string, string]; headings: string }
>;

const getKind = (value: unknown) => IMPORT_KINDS.find((kind) => kind.value === value);

const hasSchoolYear = (document?: Record<string, unknown>) =>
  document?.["kind"] === "classTeachers" || document?.["kind"] === "volunteerRoster";

const createInstructionLine = (label: string, text: string) =>
  createElement("div", null, createElement("strong", null, `${label} `), text);

const createUploadInstructions = ({
  effect,
  headings,
}: (typeof INSTRUCTIONS)[keyof typeof INSTRUCTIONS]) =>
  createElement(
    "div",
    null,
    createInstructionLine(
      "Step 1.",
      "Drag your spreadsheet into the box below, or click Upload. It must be an .xlsx file.",
    ),
    createInstructionLine("Step 2.", "Click Publish at the bottom right."),
    createInstructionLine(
      "Step 3.",
      "Wait a minute or two. The Result appears below, starting with the time it ran.",
    ),
    createElement("br"),
    createInstructionLine("Another file?", "Add it in the box below and click Publish again."),
    createInstructionLine(
      "Wrong file?",
      "Click “Undo last upload” in the menu next to Publish. It puts things back as they were.",
    ),
    createElement("br"),
    createInstructionLine(effect[0], effect[1]),
    createInstructionLine("Column headings.", headings),
    createElement("br"),
  );

export const spreadsheetImport = defineType({
  name: "spreadsheetImport",
  title: "Spreadsheet upload",
  type: "document",
  icon: UploadIcon,
  fields: [
    defineField({
      name: "kind",
      title: "What is in the file?",
      type: "string",
      options: { list: [...IMPORT_KINDS] },
      hidden: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "schoolYear",
      title: "School year",
      type: "string",
      description: "Pick the school year this list is for. It is shown at the top of the page.",
      options: { list: SCHOOL_YEARS, layout: "dropdown" },
      initialValue: getCurrentSchoolYear,
      hidden: ({ document }) => !hasSchoolYear(document),
      validation: (rule) =>
        rule.custom((value, { document }) =>
          !hasSchoolYear(document) || value ? true : "Pick the school year.",
        ),
    }),
    defineField({
      name: "file",
      title: "Spreadsheet file",
      type: "file",
      description: "An .xlsx file. The steps are below.",
      components: { input: UploadInput },
      options: { accept: ".xlsx" },
      validation: (rule) =>
        rule.custom((value, { document }) =>
          value || document?.["importReport"] ? true : "Choose the spreadsheet file.",
        ),
    }),
    defineField({
      name: "importReport",
      title: "Result",
      type: "text",
      rows: 8,
      readOnly: true,
      hidden: ({ value }) => !value,
      description:
        "What was imported and any rows that were skipped. Filled in automatically. If the time at the start is old, wait a minute for the new result.",
    }),
    defineField({
      name: "undoData",
      type: "text",
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: "processedFile",
      type: "string",
      readOnly: true,
      hidden: true,
    }),
  ],
  preview: {
    select: { kind: "kind", schoolYear: "schoolYear", importReport: "importReport" },
    prepare: ({ kind, schoolYear, importReport }) => ({
      title: getKind(kind)?.title ?? "Spreadsheet upload",
      subtitle:
        typeof importReport === "string"
          ? importReport.split("\n")[0]
          : [schoolYear, "Waiting to be imported"].filter(Boolean).join(" · "),
    }),
  },
});

function UploadInput(props: FileInputProps) {
  const kind = getKind(useFormValue(["kind"]));

  return createElement(
    Fragment,
    null,
    kind ? createUploadInstructions(INSTRUCTIONS[kind.value]) : null,
    props.renderDefault(props),
  );
}

import { BookIcon } from "@sanity/icons/Book";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { UserIcon } from "@sanity/icons/User";
import {
  type ConditionalPropertyCallbackContext,
  defineArrayMember,
  defineField,
  defineType,
} from "sanity";
import { describeRepeatedDates, isAdminView } from "../field-rules";
import { createPersonFields } from "../objects/person-fields";
import { getToday } from "../school-years";

const GROUP_OPTIONS = [
  { title: "Grade levels (K–7)", value: "grade" },
  { title: "Youth", value: "youth" },
  { title: "Enrichment", value: "enrichment" },
  { title: "Other", value: "other" },
];

const describeSessions = (sessions: unknown) => {
  const count = Array.isArray(sessions) ? sessions.length : 0;

  return count === 0 ? "No sessions yet" : `${count} ${count === 1 ? "session" : "sessions"}`;
};

const formatSessionDate = (date: unknown) =>
  typeof date === "string" && !Number.isNaN(Date.parse(`${date}T12:00:00`))
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No date";

const getGroupTitle = (value: unknown) =>
  GROUP_OPTIONS.find((option) => option.value === value)?.title;

const isLockedForEditors = ({ currentUser }: ConditionalPropertyCallbackContext) =>
  !isAdminView(currentUser);

export const classPage = defineType({
  name: "classPage",
  title: "Class page",
  type: "document",
  icon: BookIcon,
  fieldsets: [
    {
      name: "setup",
      title: "Set up by the site administrator",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: "sessions",
      title: "Class sessions",
      type: "array",
      description:
        "Add one row after each class Sunday. Parents see the newest first. Preview on the site before Publish.",
      validation: (rule) =>
        rule.custom((sessions) => describeRepeatedDates(sessions) ?? true).warning(),
      of: [
        defineArrayMember({
          name: "classSession",
          title: "Session",
          type: "object",
          icon: CalendarIcon,
          fields: [
            defineField({
              name: "date",
              title: "Class date",
              type: "date",
              options: { dateFormat: "YYYY-MM-DD" },
              initialValue: getToday,
              validation: (rule) => [
                rule.required().error("Pick the class date."),
                rule
                  .custom((date) =>
                    !date || date <= getToday()
                      ? true
                      : "This day hasn't happened yet. Pick the day of the class.",
                  )
                  .warning(),
              ],
            }),
            defineField({
              name: "covered",
              title: "What we covered",
              type: "text",
              rows: 4,
              validation: (rule) => rule.required().error("Add a few lines about the class."),
            }),
            defineField({
              name: "homework",
              title: "Homework (optional)",
              type: "text",
              rows: 3,
            }),
            defineField({
              name: "links",
              title: "Links for this class (optional)",
              type: "array",
              of: [defineArrayMember({ type: "classLink" })],
            }),
          ],
          preview: {
            select: { date: "date", covered: "covered" },
            prepare: ({ date, covered }) => ({
              title: formatSessionDate(date),
              subtitle: covered,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "teachers",
      title: "Teachers",
      type: "array",
      description:
        "One entry per teacher, shown on this class page. Everything here is public, so only add details approved for the website. Drag to reorder.",
      of: [
        defineArrayMember({
          name: "classTeacher",
          title: "Teacher",
          type: "object",
          icon: UserIcon,
          fields: createPersonFields(),
          preview: { select: { title: "name", subtitle: "email", media: "photo" } },
        }),
      ],
    }),
    defineField({
      name: "assistants",
      title: "Youth assistants (optional)",
      type: "array",
      description:
        "Y4 and Y5 students who help in this class. A teacher upload does not change them.",
      of: [defineArrayMember({ type: "youthAssistant" })],
    }),
    defineField({
      name: "pinnedNote",
      title: "Pinned note (optional)",
      type: "text",
      rows: 3,
      description: "A short announcement shown above the sessions, such as a schedule change.",
    }),
    defineField({
      name: "links",
      title: "Class links (optional)",
      type: "array",
      description:
        "Links that stay useful all year, such as the class handbook or a shared folder.",
      of: [defineArrayMember({ type: "classLink" })],
    }),
    defineField({
      name: "title",
      title: "Class name",
      type: "string",
      readOnly: isLockedForEditors,
      fieldset: "setup",
      validation: (rule) => rule.required().error("Add the class name."),
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      description: "Fixed when the class was created, so saved links keep working.",
      readOnly: true,
      fieldset: "setup",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "group",
      title: "Section",
      type: "string",
      readOnly: isLockedForEditors,
      fieldset: "setup",
      options: { list: GROUP_OPTIONS, layout: "radio" },
      validation: (rule) => rule.required().error("Pick a section."),
    }),
    defineField({
      name: "sortOrder",
      title: "Order",
      type: "number",
      description: "Lowest number is listed first.",
      readOnly: isLockedForEditors,
      fieldset: "setup",
      validation: (rule) => rule.required().integer().min(0),
    }),
  ],
  preview: {
    select: { title: "title", group: "group", sessions: "sessions" },
    prepare: ({ title, group, sessions }) => ({
      title: title || "Untitled class",
      subtitle: [getGroupTitle(group), describeSessions(sessions)].filter(Boolean).join(" · "),
    }),
  },
});

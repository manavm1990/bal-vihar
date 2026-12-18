import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import { defineArrayMember, defineField, defineType } from "sanity";
import { describeCount } from "../describe-count";
import { createContactFields } from "../objects/contact-fields";
import { getCurrentSchoolYear, SCHOOL_YEARS } from "../school-years";

const createFacultyContact = () =>
  defineArrayMember({
    name: "facultyContact",
    title: "Person",
    type: "object",
    icon: UserIcon,
    fields: createContactFields(),
    preview: { select: { title: "name", subtitle: "email" } },
  });

export const teachingFaculty = defineType({
  name: "teachingFaculty",
  title: "Teaching Faculty",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({
      name: "schoolYear",
      title: "School year",
      type: "string",
      description: "Shown under the page title. A teacher upload sets this too.",
      options: { list: SCHOOL_YEARS, layout: "dropdown" },
      initialValue: getCurrentSchoolYear,
      validation: (rule) => rule.required().error("Pick the school year."),
    }),
    defineField({
      name: "programs",
      title: "Programs and coordinators",
      type: "array",
      description:
        "Bhajan, Yoga, Art, Youth Group and similar programs, with their coordinators and teams. Drag to reorder.",
      of: [
        defineArrayMember({
          name: "teachingProgram",
          title: "Program",
          type: "object",
          icon: UsersIcon,
          fields: [
            defineField({
              name: "name",
              title: "Program name",
              type: "string",
              validation: (rule) => rule.required().min(1),
            }),
            defineField({
              name: "coordinators",
              title: "Coordinators",
              type: "array",
              of: [createFacultyContact()],
            }),
            defineField({
              name: "team",
              title: "Team",
              type: "array",
              of: [createFacultyContact()],
            }),
            defineField({
              name: "assistants",
              title: "Youth assistants (optional)",
              type: "array",
              of: [defineArrayMember({ type: "youthAssistant" })],
            }),
          ],
          preview: {
            select: { title: "name", coordinators: "coordinators" },
            prepare: ({ title, coordinators }) => ({
              title: title || "Untitled program",
              subtitle: describeCount({
                items: coordinators,
                singular: "coordinator",
                plural: "coordinators",
              }),
            }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { schoolYear: "schoolYear" },
    prepare: ({ schoolYear }) => ({
      title: "Teaching Faculty",
      subtitle: schoolYear,
    }),
  },
});

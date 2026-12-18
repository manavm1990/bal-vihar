import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineArrayMember, defineField, defineType } from "sanity";
import { linkAnnotation } from "../objects/link-annotation";

const createFaqAnswer = () => [
  defineArrayMember({
    type: "block",
    styles: [{ title: "Normal", value: "normal" }],
    lists: [{ title: "Bullet list", value: "bullet" }],
    marks: {
      decorators: [
        { title: "Bold", value: "strong" },
        { title: "Italic", value: "em" },
      ],
      annotations: [linkAnnotation],
    },
  }),
];

export const faqs = defineType({
  name: "faqs",
  title: "Questions & Answers",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      hidden: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "items",
      title: "Questions and answers",
      type: "array",
      description:
        "Shown on the Questions & Contact page, in this order, and searchable on the site. Drag to reorder. Add a new question at the bottom or anywhere in the list.",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: "faqItem",
          title: "Question",
          type: "object",
          icon: HelpCircleIcon,
          fields: [
            defineField({
              name: "question",
              type: "string",
              validation: (rule) => rule.required().min(1),
            }),
            defineField({
              name: "answer",
              type: "array",
              of: createFaqAnswer(),
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: { select: { title: "question" } },
        }),
      ],
    }),
    defineField({
      name: "contactReasons",
      title: 'Contact form: "I want to" choices',
      type: "array",
      description:
        'The choices in the "I want to" menu on the contact form, in this order. Drag to reorder. "Something else" is always added at the end, so you do not need to add it.',
      of: [
        defineArrayMember({
          name: "contactReason",
          title: "Choice",
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "What the visitor sees",
              type: "string",
              description: 'Start with a verb, e.g. "Volunteer or teach".',
              validation: (rule) => rule.required().error("Add the wording for this choice."),
            }),
            defineField({
              name: "email",
              title: "Send these messages to (optional)",
              type: "string",
              description: "The inbox that should get messages about this choice.",
              validation: (rule) => rule.email().error("Enter a full email address."),
            }),
          ],
          preview: { select: { title: "label", subtitle: "email" } },
        }),
      ],
      validation: (rule) => rule.max(8).warning("More than eight choices is hard to scan."),
    }),
  ],
  preview: {
    prepare() {
      return { title: "Questions & Answers" };
    },
  },
});

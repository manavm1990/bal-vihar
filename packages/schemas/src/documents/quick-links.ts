import { ThLargeIcon } from "@sanity/icons/ThLarge";
import { defineArrayMember, defineField, defineType } from "sanity";
import { createLinkRules } from "../objects/link-annotation";

export const quickLinks = defineType({
  name: "quickLinks",
  title: "Find it fast cards",
  type: "document",
  icon: ThLargeIcon,
  fields: [
    defineField({
      name: "title",
      title: "Internal title",
      type: "string",
      initialValue: "Find it fast",
      hidden: true,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cards",
      title: "Cards",
      type: "array",
      description:
        "The shortcut cards under the headline on the home page. Drag to reorder. Keep it to six or fewer so parents can scan them at a glance.",
      of: [
        defineArrayMember({
          name: "quickLink",
          title: "Card",
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Card title",
              type: "string",
              description: 'What the card is called, e.g. "Calendar".',
              validation: (rule) => rule.required().error("Add the card title."),
            }),
            defineField({
              name: "href",
              title: "Where the card goes",
              type: "url",
              description: "Use /calendar for pages on this site, or a full https:// link.",
              validation: (rule) => [
                rule.required().error("Add where the card goes."),
                ...createLinkRules(rule),
              ],
            }),
            defineField({
              name: "text",
              title: "One-line description",
              type: "string",
              description: "A short sentence under the title telling people what they will find.",
              validation: (rule) =>
                rule.max(120).warning("Keep this short so the card stays tidy."),
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "href" },
          },
        }),
      ],
      validation: (rule) => rule.max(6).warning("More than six cards is hard to scan."),
    }),
  ],
  preview: {
    prepare() {
      return { title: "Find it fast cards" };
    },
  },
});

import { defineField } from "sanity";
import { createContactFields } from "./contact-fields";

export const createPersonFields = () => [
  ...createContactFields(),
  defineField({
    name: "photo",
    title: "Headshot (optional)",
    type: "image",
    description: "Shown as a small circle next to the name. Drag a picture in, or click Upload.",
    options: { accept: "image/jpeg,image/png,image/webp", hotspot: true },
  }),
  defineField({
    name: "bio",
    title: "Bio (optional)",
    type: "text",
    rows: 4,
    description: "A few sentences parents will read on the website.",
  }),
];

import { defineArrayMember } from "sanity";
import { linkAnnotation } from "./link-annotation";

const decorators = [
  { title: "Bold", value: "strong" },
  { title: "Italic", value: "em" },
];

export const createBodyBlock = () =>
  defineArrayMember({
    type: "block",
    styles: [
      { title: "Normal", value: "normal" },
      { title: "Heading", value: "h2" },
      { title: "Subheading", value: "h3" },
    ],
    lists: [
      { title: "Bullet list", value: "bullet" },
      { title: "Numbered list", value: "number" },
    ],
    marks: { decorators: decorators, annotations: [linkAnnotation] },
  });

export const createSimpleBlock = () =>
  defineArrayMember({
    type: "block",
    styles: [{ title: "Normal", value: "normal" }],
    lists: [{ title: "Bullet list", value: "bullet" }],
    marks: { decorators: decorators, annotations: [linkAnnotation] },
  });

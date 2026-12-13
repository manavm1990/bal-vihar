import { deepStrictEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { planTeacherUpdate } from "./class-teachers";

const PHOTO = { _type: "image", asset: { _type: "reference", _ref: "image-old" } };

const plan = (documents: Parameters<typeof planTeacherUpdate>[0]["documents"]) =>
  planTeacherUpdate({
    assetIds: new Map([["https://example.com/new.jpg", "image-new"]]),
    documents,
    faculty: [{ _id: "teachingFaculty", schoolYear: "2025-26" }],
    matched: new Map([
      [
        "one",
        [{ name: "Asha Rao" }, { name: "Vikram Shah", photoLink: "https://example.com/new.jpg" }],
      ],
    ]),
    schoolYear: "2026-27",
  });

test("only the teachers of classes in the sheet change, along with the school year", () => {
  const { patches, previous } = plan([
    { _id: "one", title: "1-A", teachers: null },
    { _id: "two", title: "2-A", teachers: [{ name: "Left Alone" }] },
  ]);

  deepStrictEqual(
    patches.map(({ id, set }) => [id, Object.keys(set)]),
    [
      ["teachingFaculty", ["schoolYear"]],
      ["one", ["teachers"]],
    ],
  );
  deepStrictEqual(previous, [
    { id: "teachingFaculty", field: "schoolYear", value: "2025-26" },
    { id: "one", field: "teachers", value: null },
  ]);
});

test("a headshot already on the website stays when the sheet has no new one", () => {
  const { patches } = plan([
    { _id: "one", title: "1-A", teachers: [{ name: "asha rao", photo: PHOTO }] },
  ]);
  const teachers = patches.find(({ id }) => id === "one")?.set["teachers"];

  deepStrictEqual(
    Array.isArray(teachers) && teachers.map(({ name, photo }) => [name, photo.asset._ref]),
    [
      ["Asha Rao", "image-old"],
      ["Vikram Shah", "image-new"],
    ],
  );
});

test("a class with edits waiting for Publish has both copies updated and remembered", () => {
  const { patches, previous } = plan([
    { _id: "one", title: "1-A", teachers: [{ name: "Old" }] },
    { _id: "drafts.one", title: "1-A", teachers: [{ name: "Draft" }] },
  ]);

  equal(patches.filter(({ id }) => id === "one" || id === "drafts.one").length, 2);
  deepStrictEqual(previous.at(-1), {
    id: "one",
    field: "teachers",
    value: [{ name: "Old" }],
    draftValue: [{ name: "Draft" }],
  });
});

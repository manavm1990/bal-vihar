import { deepStrictEqual, equal, throws } from "node:assert/strict";
import { test } from "node:test";
import { matchPlaces, parsePeople } from "./people";
import { SheetError } from "./sheet";

const COLUMNS = {
  name: { label: "Teacher", pattern: /^teacher$/i },
  place: { label: "Class", noun: "class", pattern: /^class$/i },
};
const HEADINGS = ["Class", "Teacher", "Email", "Phone", "Headshot URL", "Bio"];
const CLASSES = [
  { id: "one", title: "1-A" },
  { id: "bhajan", title: "Bhajan" },
];

test("reads every column and formats a phone number Excel stored as a number", () => {
  const { notes, people, problems } = parsePeople(
    [
      ["Teachers 2026-27"],
      HEADINGS,
      [
        "1-A",
        "Asha Rao",
        "asha@example.com",
        3145550101,
        "https://example.com/a.jpg",
        "One.\nTwo.",
      ],
      [],
    ],
    COLUMNS,
  );

  deepStrictEqual([notes, problems], [[], []]);
  deepStrictEqual(people, [
    {
      person: {
        bio: "One.\nTwo.",
        email: "asha@example.com",
        name: "Asha Rao",
        phone: "314-555-0101",
        photoLink: "https://example.com/a.jpg",
      },
      places: ["1-A"],
      row: 3,
    },
  ]);
});

test("a bad email or phone is left out without losing the person", () => {
  const { notes, people } = parsePeople(
    [HEADINGS, ["1-A", "Asha Rao", "asha at home", "ask me"]],
    COLUMNS,
  );

  deepStrictEqual(people[0]?.person, { name: "Asha Rao" });
  equal(notes.length, 2);
});

test("rows without a class or name are reported and missing columns stop the import", () => {
  const { problems } = parsePeople([HEADINGS, ["", "Asha Rao"], ["1-A", ""]], COLUMNS);

  deepStrictEqual(problems, [
    { row: 2, reason: "it has no class" },
    { row: 3, reason: "it has no name" },
  ]);
  throws(() => parsePeople([["Name", "Email"]], COLUMNS), SheetError);
});

test("class names match loosely, one person can be in two, and unknown names are reported", () => {
  const { people } = parsePeople(
    [HEADINGS, ["1a, bhajan", "Asha Rao"], ["1-A", "asha  rao"], ["9-Z", "Vikram Shah"]],
    COLUMNS,
  );
  const { matched, problems } = matchPlaces(people, CLASSES, "class");

  deepStrictEqual(
    [...matched].map(([id, list]) => [id, list.map(({ name }) => name)]),
    [
      ["one", ["Asha Rao"]],
      ["bhajan", ["Asha Rao"]],
    ],
  );
  deepStrictEqual(problems, [
    { row: 4, reason: "“9-Z” is not the name of a class on the website" },
  ]);
});

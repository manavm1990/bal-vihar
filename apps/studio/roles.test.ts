import { deepStrictEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import { getAccess, type Person, SECTION_IDS } from "./roles";

const people = new Map<string, Person>([
  ["photosPerson", { role: "photos" }],
  ["teacher", { role: "teacher", classes: ["grade-3"] }],
]);

const admin = { id: "admin", roles: [{ name: "administrator" }] };

const createUser = (id: string) => ({ id, roles: [{ name: "editor" }] });

test("anyone not on the list sees every section", () => {
  const { canSee, classes } = getAccess(createUser("someoneElse"), {
    people: people,
    viewAs: null,
  });

  equal(SECTION_IDS.every(canSee), true);
  equal(classes, null);
});

test("a teacher sees only classes, limited to their own", () => {
  const { canSee, classes, types } = getAccess(createUser("teacher"), {
    people: people,
    viewAs: null,
  });

  deepStrictEqual(SECTION_IDS.filter(canSee), ["classes"]);
  deepStrictEqual(classes, ["grade-3"]);
  deepStrictEqual(types, ["classPage"]);
});

test("a role's types cover every section it can see, without repeats", () => {
  const { types } = getAccess(createUser("photosPerson"), { people: people, viewAs: null });

  deepStrictEqual(types, ["photoGallery", "photoAlbum"]);
});

test("signed-out or unknown users fall back to everything", () => {
  equal(getAccess(undefined, { people: people, viewAs: null }).canSee("policies"), true);
});

test("an administrator viewing as a teacher of two classes sees just those classes", () => {
  const { canSee, classes } = getAccess(admin, { people: people, viewAs: "teacherOfTwo" });

  deepStrictEqual(SECTION_IDS.filter(canSee), ["classes"]);
  deepStrictEqual(classes, ["3-a", "bhajan"]);
});

test("an education lead sees every class plus the faculty and team lists", () => {
  const { canSee, classes } = getAccess(admin, { people: people, viewAs: "education" });

  deepStrictEqual(SECTION_IDS.filter(canSee), ["adminTeam", "classes", "faculty"]);
  equal(classes, null);
});

test("the Impact Award belongs to the B-VISION coordinator, not the volunteer coordinator", () => {
  deepStrictEqual(getAccess(admin, { people: people, viewAs: "bVision" }).types, ["impactAward"]);
  deepStrictEqual(getAccess(admin, { people: people, viewAs: "volunteers" }).types, [
    "volunteerRoster",
    "spreadsheetImport",
  ]);
});

test("the president sees only the President's Message", () => {
  const { canSee } = getAccess(admin, { people: people, viewAs: "president" });

  deepStrictEqual(SECTION_IDS.filter(canSee), ["presidentsMessage"]);
});

test("a chosen view is ignored for non-administrators and for unknown names", () => {
  deepStrictEqual(getAccess(createUser("teacher"), { people: people, viewAs: "photos" }).classes, [
    "grade-3",
  ]);
  equal(SECTION_IDS.every(getAccess(admin, { people: people, viewAs: "nobody" }).canSee), true);
});

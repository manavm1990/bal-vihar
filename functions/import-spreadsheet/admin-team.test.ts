import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import { planAdminUpdate } from "./admin-team";

const PHOTO = { _type: "image", asset: { _type: "reference", _ref: "image-old" } };
const FINANCE = { _key: "fin", name: "Finance", description: "Handles the budget." };
const EVENTS = { _key: "ev", name: "Events", members: [{ name: "Left Alone" }] };

test("members of the teams in the sheet change and everything else about the teams stays", () => {
  const { patches, previous } = planAdminUpdate({
    assetIds: new Map(),
    documents: [{ _id: "volunteersList", teams: [FINANCE, EVENTS] }],
    matched: new Map([["fin", [{ name: "Asha Rao" }]]]),
  });
  const [finance, events] = patches[0]?.set.teams ?? [];

  deepStrictEqual(finance?.description, "Handles the budget.");
  deepStrictEqual(
    finance?.members?.map(({ name }) => name),
    ["Asha Rao"],
  );
  deepStrictEqual(events, EVENTS);
  deepStrictEqual(previous, { id: "volunteersList", field: "teams", value: [FINANCE, EVENTS] });
});

test("a headshot follows a person to a new team, and a waiting draft is updated too", () => {
  const draftTeams = [{ ...FINANCE, description: "New wording." }];
  const { patches, previous } = planAdminUpdate({
    assetIds: new Map(),
    documents: [
      {
        _id: "volunteersList",
        teams: [FINANCE, { ...EVENTS, members: [{ name: "asha rao", photo: PHOTO }] }],
      },
      { _id: "drafts.volunteersList", teams: draftTeams },
    ],
    matched: new Map([["fin", [{ name: "Asha Rao" }]]]),
  });

  deepStrictEqual(
    patches.map(({ id, set }) => [id, set.teams[0]?.members?.[0]?.photo]),
    [
      ["volunteersList", PHOTO],
      ["drafts.volunteersList", PHOTO],
    ],
  );
  deepStrictEqual(patches[1]?.set.teams[0]?.description, "New wording.");
  deepStrictEqual(previous.draftValue, draftTeams);
});

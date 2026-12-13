import type { SanityClient } from "@sanity/client";
import type { Person } from "./people";
import {
  createDraftId,
  createPeople,
  formatCount,
  type PreviousValue,
  readPeople,
  type SavedPerson,
} from "./people-import";
import { type Row, SheetError } from "./sheet";

interface AdminDocument {
  _id: string;
  teams: AdminTeam[] | null;
}

interface AdminTeam {
  [field: string]: unknown;
  _key: string;
  description?: string;
  members?: SavedPerson[];
  name?: string;
}

const COLUMNS = {
  name: { label: "Name", pattern: /^name$/i },
  place: { label: "Role", noun: "team", pattern: /^(role|team)$/i },
};
const adminTeamId = "volunteersList";

export async function importAdminTeam(client: SanityClient, rows: Row[], isDryRun: boolean) {
  const documents = await client.fetch<AdminDocument[]>(
    "*[_id in $ids]{_id, teams}",
    { ids: [adminTeamId, createDraftId(adminTeamId)] },
    { perspective: "raw" },
  );
  const teams = documents.find(({ _id }) => _id === adminTeamId)?.teams ?? [];
  const places = teams.flatMap(({ _key, name }) => (name ? [{ id: _key, title: name }] : []));
  if (places.length === 0)
    throw new SheetError("add the teams under “Edit the teams” and publish them first.");

  const { assetIds, details, matched, personCount, problems } = await readPeople({
    client,
    columns: COLUMNS,
    isDryRun,
    places,
    rows,
  });

  if (matched.size === 0)
    return {
      summary: "Nothing was imported: no row has both a name and a role that is a team.",
      details,
      problems,
    } as const;

  const { patches, previous } = planAdminUpdate({ assetIds, documents, matched });

  if (!isDryRun)
    await patches
      .reduce((transaction, { id, set }) => transaction.patch(id, { set }), client.transaction())
      .commit();

  return {
    summary: `${formatCount(personCount, "person", "people")} listed in ${formatCount(matched.size, "team", "teams")}. Click “Undo last upload” to put the old lists back.`,
    details,
    problems,
    undo: { kind: "adminTeam", previous: [previous] },
  } as const;
}

/** Edits waiting for Publish get the new members too, or publishing them would bring the old ones back. */
export function planAdminUpdate({
  assetIds,
  documents,
  matched,
}: {
  assetIds: ReadonlyMap<string, string>;
  documents: AdminDocument[];
  matched: ReadonlyMap<string, Person[]>;
}) {
  const current = documents.flatMap(({ teams }) =>
    (teams ?? []).flatMap(({ members }) => members ?? []),
  );
  const membersByTeam = new Map(
    [...matched].map(([key, people]) => [
      key,
      createPeople("volunteerContact", people, current, assetIds),
    ]),
  );
  const draft = documents.find(({ _id }) => _id === createDraftId(adminTeamId));
  const previous: PreviousValue = {
    id: adminTeamId,
    field: "teams",
    value: documents.find(({ _id }) => _id === adminTeamId)?.teams ?? null,
    ...(draft ? { draftValue: draft.teams } : {}),
  };

  return {
    patches: documents.map(({ _id, teams }) => ({
      id: _id,
      set: {
        teams: (teams ?? []).map((team) => {
          const members = membersByTeam.get(team._key);

          return members ? { ...team, members } : team;
        }),
      },
    })),
    previous,
  } as const;
}

/**
 * Allows user to undo the last upload of documents.
 */
import { singletonIds } from "@bv/schemas";
import { apiVersion } from "@bv/schemas/constants";
import { useState } from "react";
import type { DocumentActionProps, SanityClient, SanityDocument } from "sanity";
import { useClient } from "sanity";

interface PreviousValue {
  draftValue?: unknown;
  field: string;
  id: string;
  value: unknown;
}

type UndoRecord =
  | { kind: "adminTeam" | "classTeachers"; previous: PreviousValue[] }
  | { kind: "calendar"; createdIds: string[] }
  | { kind: "volunteerRoster"; draft: SanityDocument | null; published: SanityDocument | null };

export default function UndoUploadAction({ id, draft, published }: DocumentActionProps) {
  const client = useClient({ apiVersion });
  const [phase, setPhase] = useState<"idle" | "confirm" | "working" | "failed">("idle");
  const undo = parseUndo(published?.["undoData"]);

  if (!undo) return null;

  const close = () => setPhase("idle");

  const description = {
    label: "Undo last upload",
    tone: "caution",
    disabled: phase === "working",
    onHandle: () => setPhase("confirm"),
  } as const;

  if (phase === "confirm")
    return {
      ...description,
      dialog: {
        type: "confirm",
        tone: "caution",
        message: describeUndo(undo),
        confirmButtonText: "Undo upload",
        onCancel: close,
        onConfirm: () => {
          setPhase("working");
          runUndo({
            client,
            hasDraft: draft !== null,
            id,
            report: published?.["importReport"],
            undo,
          })
            .then(close)
            .catch(() => setPhase("failed"));
        },
      },
    } as const;

  if (phase === "failed")
    return {
      ...description,
      dialog: {
        type: "dialog",
        header: "Could not undo",
        content:
          undo.kind === "calendar"
            ? "Nothing was changed. One of the events is probably linked from a custom page: remove that link first, then try again."
            : "Nothing was changed. Please try again in a minute.",
        onClose: close,
      },
    } as const;

  return description;
}

const createRestorePatch = (field: string, value: unknown) =>
  value === null || value === undefined ? { unset: [field] } : { set: { [field]: value } };

function describeUndo(undo: UndoRecord) {
  if (undo.kind === "calendar")
    return `Delete the ${undo.createdIds.length} events the last upload added? Any changes made to them since are lost too.`;
  if (undo.kind === "adminTeam")
    return "Put back the Administrative Team as it was before the last upload? Changes made to the teams since then are lost, including team names and descriptions.";
  if (undo.kind === "classTeachers")
    return "Put back the class teachers as they were before the last upload? Changes made to those teachers since then are lost. Class updates and homework are not touched.";

  return "Put back the event volunteers list as it was before the last upload? Changes made to the list since then are lost.";
}

const isUndoRecord = (value: unknown): value is UndoRecord =>
  typeof value === "object" &&
  value !== null &&
  "kind" in value &&
  (value.kind === "adminTeam" ||
    value.kind === "calendar" ||
    value.kind === "classTeachers" ||
    value.kind === "volunteerRoster");

function parseUndo(value: unknown) {
  if (typeof value !== "string") return null;

  try {
    const parsed: unknown = JSON.parse(value);
    return isUndoRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function restoreDocument(document: SanityDocument) {
  const { _rev, _updatedAt, ...rest } = document;
  return rest;
}

async function runUndo({
  client,
  hasDraft,
  id,
  report,
  undo,
}: {
  client: SanityClient;
  hasDraft: boolean;
  id: string;
  report: unknown;
  undo: UndoRecord;
}) {
  const transaction = client.transaction();

  if (undo.kind === "calendar")
    for (const eventId of undo.createdIds) transaction.delete(eventId).delete(`drafts.${eventId}`);
  else if ("previous" in undo) {
    const ids = undo.previous.flatMap(({ id }) => [id, `drafts.${id}`]);
    const existing = new Set(
      await client.fetch<string[]>("*[_id in $ids]._id", { ids }, { perspective: "raw" }),
    );

    for (const { draftValue, field, id, value } of undo.previous) {
      const draftId = `drafts.${id}`;

      if (existing.has(id)) transaction.patch(id, createRestorePatch(field, value));
      if (existing.has(draftId))
        transaction.patch(
          draftId,
          createRestorePatch(field, draftValue === undefined ? value : draftValue),
        );
    }
  } else {
    if (undo.published) transaction.createOrReplace(restoreDocument(undo.published));
    else transaction.delete(singletonIds.volunteerRoster);

    if (undo.draft) transaction.createOrReplace(restoreDocument(undo.draft));
    else transaction.delete(`drafts.${singletonIds.volunteerRoster}`);
  }

  const undone = `${new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" })}: The last upload was undone.`;

  if (hasDraft) transaction.patch(`drafts.${id}`, { unset: ["undoData"] });

  await transaction
    .patch(id, {
      unset: ["undoData"],
      set: { importReport: typeof report === "string" ? `${undone}\n\n${report}` : undone },
    })
    .commit();
}
